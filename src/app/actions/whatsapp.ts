"use server";

import { randomInt } from "node:crypto";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isWorkerOnline } from "@/lib/whatsapp/worker";

const SESSION_ROOT = process.env.BOT_SESSION_DIR || ".wa-auth";
const OWNER_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const OWNER_CODE_LENGTH = 6;
const OWNER_CODE_TTL_MINUTES = 15;

async function getTenantId() {
  const session = await getSession();
  return session?.tenantId ?? null;
}

/** Solo dueño o administrador del negocio pueden gestionar la vinculación. */
async function getManagerTenantId() {
  const session = await getSession();
  if (!session?.tenantId) return null;
  if (!["OWNER", "ADMIN"].includes(session.role)) return null;
  return session.tenantId;
}

/**
 * Pide al worker que abra una sesión nueva. El worker corre aparte (`npm run
 * bot`): acá solo se deja el estado en PENDING y el QR aparece en la base.
 */
export async function startWhatsAppConnectionAction() {
  const tenantId = await getTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    await prisma.whatsAppAccount.upsert({
      where: { tenantId },
      create: { tenantId, status: "PENDING", botEnabled: true },
      update: {
        status: "PENDING",
        botEnabled: true,
        qr: null,
        qrUpdatedAt: null,
        lastError: null,
        disconnectRequestedAt: null,
        displayPhoneNumber: null,
        selfJid: null,
      },
    });

    revalidatePath("/admin/whatsapp");
    return { success: true };
  } catch (error) {
    console.error("Error al iniciar la conexión de WhatsApp:", error);
    return { success: false, error: "No se pudo iniciar la conexión." };
  }
}

/**
 * Desvincula el número.
 *
 * Si el worker está vivo, el logout lo hace él (Baileys necesita cerrar la
 * conexión). Si no está corriendo, no hay sesión que cerrar: limpiamos la
 * credencial del disco acá mismo para no dejar el dispositivo vinculado.
 */
export async function disconnectWhatsAppAction() {
  const tenantId = await getTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    const account = await prisma.whatsAppAccount.findUnique({
      where: { tenantId },
      select: { workerSeenAt: true },
    });

    if (!account) return { success: true };

    if (!isWorkerOnline(account.workerSeenAt)) {
      try {
        rmSync(join(/*turbopackIgnore: true*/ SESSION_ROOT, tenantId), {
          recursive: true,
          force: true,
        });
      } catch (error) {
        console.error("No se pudo borrar la sesión local de WhatsApp:", error);
      }

      await prisma.whatsAppAccount.update({
        where: { tenantId },
        data: {
          status: "DISABLED",
          botEnabled: false,
          qr: null,
          qrUpdatedAt: null,
          displayPhoneNumber: null,
          selfJid: null,
          lastError: null,
          disconnectRequestedAt: null,
        },
      });
    } else {
      await prisma.whatsAppAccount.update({
        where: { tenantId },
        data: {
          botEnabled: false,
          qr: null,
          qrUpdatedAt: null,
          disconnectRequestedAt: new Date(),
        },
      });
    }

    revalidatePath("/admin/whatsapp");
    return { success: true };
  } catch (error) {
    console.error("Error al desconectar WhatsApp:", error);
    return { success: false, error: "No se pudo desconectar el número." };
  }
}

/** Pausa o reanuda las respuestas sin desvincular el dispositivo. */
export async function toggleWhatsAppBotAction(enabled: boolean) {
  const tenantId = await getTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    await prisma.whatsAppAccount.update({
      where: { tenantId },
      data: { botEnabled: enabled },
    });

    revalidatePath("/admin/whatsapp");
    return { success: true };
  } catch (error) {
    console.error("Error al cambiar el estado del bot:", error);
    return { success: false, error: "No se pudo cambiar el estado del bot." };
  }
}

/**
 * Genera un código temporal (15 min) para vincular el WhatsApp personal del
 * dueño como administrador de su página desde el chat.
 */
export async function generateOwnerLinkCodeAction(): Promise<
  | { success: true; code: string; expiresAt: string }
  | { success: false; error: string }
> {
  const tenantId = await getManagerTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    let code = "";
    for (let i = 0; i < OWNER_CODE_LENGTH; i += 1) {
      code += OWNER_CODE_ALPHABET[randomInt(OWNER_CODE_ALPHABET.length)];
    }
    const expiresAt = new Date(
      Date.now() + OWNER_CODE_TTL_MINUTES * 60_000
    );

    await prisma.tenant.update({
      where: { id: tenantId },
      data: { ownerLinkCode: code, ownerLinkCodeExpiresAt: expiresAt },
    });

    revalidatePath("/admin/whatsapp");
    return { success: true, code, expiresAt: expiresAt.toISOString() };
  } catch (error) {
    console.error("Error al generar el código de vinculación:", error);
    return { success: false, error: "No se pudo generar el código." };
  }
}

/** Quita un teléfono autorizado como dueño del negocio. */
export async function removeOwnerPhoneAction(id: string) {
  const tenantId = await getManagerTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    await prisma.tenantOwnerPhone.delete({
      where: { id, tenantId },
    });
    revalidatePath("/admin/whatsapp");
    return { success: true };
  } catch (error) {
    console.error("Error al quitar el teléfono del dueño:", error);
    return { success: false, error: "No se pudo quitar el teléfono." };
  }
}

/** Copia el número vinculado al perfil público del salón. */
export async function publishPublicNumberAction() {
  const tenantId = await getTenantId();
  if (!tenantId) return { success: false, error: "No autorizado." };

  try {
    const account = await prisma.whatsAppAccount.findUnique({
      where: { tenantId },
      select: { displayPhoneNumber: true, status: true },
    });

    if (!account?.displayPhoneNumber || account.status !== "CONNECTED") {
      return {
        success: false,
        error: "Primero conectá el número para poder usarlo en la vitrina.",
      };
    }

    await prisma.tenant.update({
      where: { id: tenantId },
      data: { whatsappNumber: account.displayPhoneNumber },
    });

    revalidatePath("/admin/whatsapp");
    revalidatePath("/admin/configuracion");
    return { success: true };
  } catch (error) {
    console.error("Error al publicar el número de WhatsApp:", error);
    return { success: false, error: "No se pudo actualizar el número público." };
  }
}
