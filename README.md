# Pauta - Plataforma de Reservas para Negocios con Agenda

Plataforma SaaS multi-inquilino (multi-tenant) desarrollada con **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** y **Prisma ORM** con base de datos **PostgreSQL**.

---

## 🚀 Características actuales

- **Arquitectura Multi-tenant:** Aislamiento lógico de negocios mediante `tenantId`.
- **Multi-giro:** registro con selector entre 14 giros (barbería, salón, uñas, spa, dental, médico, fisio, psicología, nutrición, óptica, tattoo, veterinaria y más). Cada giro define vocabulario, acento y catálogo inicial.
- **Carga inicial por giro:** al crear el negocio se precargan categorías y servicios de ejemplo, editables.
- **Base de Datos PostgreSQL:** Modelado completo en Prisma para:
  - `Tenant`: Negocios independientes (con slug para portal público y giro).
  - `User` y `StaffProfile`: Equipo de trabajo con colores identificadores y horarios semanales.
  - `Resource`: sillas, consultorios, cabinas o equipos agendables.
  - `Category` y `Service`: Catálogo de servicios con precios y duraciones exactas en minutos.
  - `Customer` y `Appointment`: Gestión de clientes y reservas con prevención de solapamientos en tiempo real.
- **Portal de Reserva Público (`/b/[slug]`):**
  - Flujo de reserva interactivo en 4 pasos (Servicio $\rightarrow$ Profesional $\rightarrow$ Fecha/Hora $\rightarrow$ Datos de contacto).
  - Confirmación instantánea y registro directo en base de datos.
- **Panel de Administración (`/admin`):**
  - Métricas de ingresos estimados, citas activas y colaboradores.
  - Lista de citas en vivo con estados (`CONFIRMED`, `PENDING`, etc.).
  - Acceso directo al portal del cliente.

---

## 🛠️ Comandos de Desarrollo

```bash
# Iniciar servidor de desarrollo (puerto 3000)
npm run dev

# Sincronizar esquema de Prisma con PostgreSQL
npm run db:push

# Poblar datos de prueba (Tenant Barbería & Spa Vintage, staff y citas)
npm run db:seed

# Compilar para producción
npm run build

# Worker del bot de WhatsApp (proceso aparte, mantenerlo corriendo)
npm run bot

# Prueba de humo del bot: reserva, consulta y cancela contra la base real
npm run bot:smoke

# Tests unitarios del page builder (no requieren base de datos)
npm test

# Backfill: activa suscripción y publica páginas de negocios existentes
npm run page:backfill

# Prueba de humo de suscripción y page builder contra la base real
npm run page:smoke
```

---

## 🤖 Bot de WhatsApp

El bot usa **Baileys** (WhatsApp Web no oficial) desde un worker Node separado de Next:

- Se vincula un **número dedicado** escaneando un QR desde `/admin/whatsapp`.
- Las credenciales quedan en `.wa-auth/<tenantId>` (ignorado por git). La base
  guarda solo el estado visible: QR, número, errores y actividad.
- El motor vive en `src/lib/whatsapp/*` y usa el mismo dominio de reservas que
  la web y el admin. En v1 puede **reservar, ver próximas citas y cancelar**.
- Los menús son de texto numerado (sin botones ni listas nativas).
- Si el worker se apaga, el panel lo avisa: la conexión de WhatsApp no vive
  dentro de Next.

> Baileys no es la API oficial: un uso intensivo puede provocar bloqueos. Por
> eso conviene un número exclusivo para el bot, nunca el principal del salón.

---

## 🏷️ Suscripción de página y page builder

Cada negocio puede publicar su propia página pública con un diseño y una paleta
únicos dentro de la plataforma.

- **Suscripción:** al registrarse, el negocio queda con suscripción `PENDING`.
  Un superadministrador la activa manualmente desde `/superadmin` (en v1 la
  activación es manual, `provider = MANUAL`; el modelo ya reserva los ids del
  proveedor para conectar pagos después). Solo un negocio activo, con la
  feature `publicPage` y suscripción `ACTIVE` o `TRIAL` vigente, puede publicar
  y mostrar su página.
- **Página pública (`/b/[slug]`):** el page builder la arma con 4 plantillas
  con identidad visual propia (`studio` Estudio, `clinic` Clínica, `compact`
  Ficha y `ritual` Ritual), componentes con variantes reales (`hero`,
  `services`, `team`, `reviews`, `space`, `hours`, `contact`), copy adaptado al
  vocabulario de cada giro y paletas curadas de 8 familias con contraste
  validado. La identidad visual es Riel 2.0 “El tablero” (papel de plano,
  tinta, ultramar y retícula de horarios).
- **Unicidad de diseño y color:** dos páginas publicadas no pueden compartir
  `layoutSignature`, `colorSignature` ni `designSignature`. Si el diseño o la
  paleta preferidos ya están ocupados (o son demasiado parecidos a los de otra
  página publicada), el dominio ajusta automáticamente variantes/orden de las
  secciones y asigna la siguiente paleta libre; los ajustes se muestran al
  publicar.
- **Panel del dueño (`/admin/mi-pagina`):** mesa de trabajo con vista previa
  real en iframe (escritorio/móvil), elegir plantilla, secciones, orden,
  variantes y paleta libre, guardado automático de borradores, publicación y
  despublicación. Tras registrarse, el dueño llega con
  `/admin/mi-pagina?bienvenida=1` a un checklist de primeros pasos.
- **WhatsApp del dueño:** el dueño vincula su número con el código temporal
  generado en `/admin/whatsapp`. Desde ese WhatsApp puede usar el flujo
  **«Armar mi página»** para elegir plantilla, secciones, orden y estilo y
  publicar su página con confirmación. El bot usa `APP_URL` para armar los
  links de vista previa y publicación.

Comandos relacionados:

```bash
# Tests unitarios del page builder (registro, paletas, firmas y unicidad pura)
npm test

# Backfill idempotente: activa suscripciones de negocios activos sin suscripción
# y publica páginas faltantes, borradores o páginas sin firmas
npm run page:backfill

# Smoke test de integración contra la base real: publicación concurrente,
# unicidad de firmas y bloqueo por suscripción PENDING
npm run page:smoke
```

---

## 🌐 Rutas Principales

- `/`: Portada SaaS con métricas en tiempo real de la base de datos.
- `/b/[slug]`: Página pública del negocio (page builder + reservas). Demo: `/b/barberia-vintage`.
- `/admin`: Panel de control y agenda del negocio.
- `/admin/mi-pagina`: Editor de la página pública del negocio (plantilla, secciones, paleta, vista previa y publicación).
- `/admin/whatsapp`: Conexión del bot, QR y actividad reciente del canal.
- `/superadmin`: Panel de plataforma, incluida la activación manual de suscripciones.

---

## 📐 Plan de evolución

- [Vitrina + reservas por WhatsApp](docs/plan-vitrina-whatsapp.md): plan de producto y arquitectura para el portal de marca y el bot de WhatsApp.
- [Plan multi-giro + Riel](docs/plan-multivertical.md): convertir el producto en plataforma de citas para barbería, salón, dental, spa y clínica, con nuevo sistema visual.
- [Exploraciones de diseño](design/README.md): mockups estáticos de las direcciones evaluadas.

