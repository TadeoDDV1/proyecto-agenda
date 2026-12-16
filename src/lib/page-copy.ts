/**
 * Copy por giro para las Páginas Pauta.
 *
 * Deriva el vocabulario de `getVertical(vertical).terms` para que la misma
 * plantilla hable como el negocio: servicios/tratamientos, equipo/doctores,
 * clientes/pacientes/tutores, cita/consulta/sesión. Módulo puro y seguro en
 * cliente (lo consume también BookingDock).
 */

import { getVertical, type VerticalTerms } from "@/lib/verticals";

export interface PageCopy {
  vertical: string;
  terms: VerticalTerms;
  nav: {
    services: string;
    team: string;
    space: string;
    reviews: string;
    hours: string;
    contact: string;
  };
  cta: {
    book: string;
    bookShort: string;
    viewAvailability: string;
    viewServices: string;
    viewSpace: string;
    whatsapp: string;
    call: string;
    directions: string;
    back: string;
    next: string;
    confirm: string;
    done: string;
  };
  hero: {
    kickerFallback: string;
    leadFallback: string;
    addressFallback: string;
    servicesSingular: string;
    servicesPlural: string;
    teamSingular: string;
    teamPlural: string;
    reviewsSingular: string;
    reviewsPlural: string;
    openNow: string;
    closedNow: string;
    openUntilPrefix: string;
    agendaKicker: string;
    agendaTitle: string;
    agendaNote: string;
    agendaSample: string;
    agendaColumn: string;
    agendaBook: string;
    railStatusLabel: string;
    railToday: string;
    railAddress: string;
    railPhone: string;
    railWhatsApp: string;
  };
  services: {
    kicker: string;
    title: string;
    note: string;
    book: string;
    bookAriaPrefix: string;
    fallbackDescription: string;
    freeLabel: string;
    durationUnit: string;
    emptyTitle: string;
    emptyNote: string;
    tableHeadService: string;
    tableHeadCategory: string;
    tableHeadDuration: string;
    tableHeadPrice: string;
    tableHeadAction: string;
  };
  team: {
    kicker: string;
    title: string;
    note: string;
    roleFallback: string;
    bookWith: string;
    bioFallback: string;
  };
  reviews: {
    kicker: string;
    title: string;
    note: string;
    averageLabel: string;
    basedOn: string;
    ratingUnit: string;
    authorRole: string;
  };
  space: {
    kicker: string;
    title: string;
    note: string;
    storyFallback: string;
    hoursTitle: string;
    hoursKicker: string;
    manifestoTitle: string;
    manifestoNote: string;
    manifestoPoints: string[];
    mapTitle: string;
    mapNote: string;
    contactTitle: string;
    followTitle: string;
  };
  hours: {
    kicker: string;
    title: string;
    note: string;
    today: string;
    todayTitle: string;
    nextTitle: string;
    closed: string;
    closedNow: string;
    openNow: string;
    weeklyTitle: string;
    leadTimeLabel: string;
    leadTimeNote: string;
    railTitle: string;
    addressLabel: string;
    hoursLabel: string;
    noHours: string;
  };
  contact: {
    kicker: string;
    title: string;
    note: string;
    closeTitle: string;
    closeNote: string;
    whatsappTitle: string;
    whatsappNote: string;
    whatsappMissing: string;
    whatsappCta: string;
    visitTitle: string;
    visitNote: string;
    addressLabel: string;
    phoneLabel: string;
    scheduleLabel: string;
  };
  booking: {
    service: string;
    serviceFallback: string;
    date: string;
    time: string;
    chooseDate: string;
    chooseTime: string;
    sheetKicker: string;
    confirmedKicker: string;
    confirmedTitle: string;
    confirmedHeading: string;
    confirmedText: string;
    stepService: string;
    stepStaff: string;
    stepDateTime: string;
    stepDetails: string;
    availableServices: string;
    staffAny: string;
    staffAnyNote: string;
    staffChoose: string;
    staffAssignedSuffix: string;
    daysAhead: string;
    loadingDays: string;
    loadingSlots: string;
    noSlots: string;
    closed: string;
    free: string;
    noCapacity: string;
    professional: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    summaryService: string;
    summaryProfessional: string;
    summaryDate: string;
    summaryTime: string;
    summaryDuration: string;
    summaryTotal: string;
    nameRequiredError: string;
    back: string;
    next: string;
    confirming: string;
    confirm: string;
    done: string;
    closeLabel: string;
  };
}

function lower(value: string): string {
  return value.toLowerCase();
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function getPageCopy(
  vertical: string | null | undefined,
  tenantName = "el negocio",
  currency = "MXN"
): PageCopy {
  const config = getVertical(vertical);
  const terms = config.terms;
  const service = lower(terms.service);
  const services = lower(terms.services);
  const professional = lower(terms.professional);
  const professionals = lower(terms.professionals);
  const customer = lower(terms.customer);
  const customers = lower(terms.customers);
  const appointment = lower(terms.appointment);
  const name = tenantName.trim() || "el negocio";

  return {
    vertical: config.id,
    terms,
    nav: {
      services: terms.services,
      team: terms.professionals,
      space: "El espacio",
      reviews: "Reseñas",
      hours: "Horarios",
      contact: "Contacto",
    },
    cta: {
      book: `Reservar ${appointment}`,
      bookShort: "Reservar",
      viewAvailability: "Ver disponibilidad",
      viewServices: `Ver ${services}`,
      viewSpace: "Conocer el espacio",
      whatsapp: "Escribir por WhatsApp",
      call: "Llamar",
      directions: "Cómo llegar",
      back: "Atrás",
      next: "Continuar",
      confirm: `Confirmar ${appointment}`,
      done: "Listo",
    },
    hero: {
      kickerFallback: "Reservas en línea",
      leadFallback: `${name} atiende con reserva previa.`,
      addressFallback: "Atención con reserva",
      servicesSingular: service,
      servicesPlural: services,
      teamSingular: professional,
      teamPlural: professionals,
      reviewsSingular: "reseña",
      reviewsPlural: "reseñas",
      openNow: "Abierto ahora",
      closedNow: "Cerrado ahora",
      openUntilPrefix: "Abierto hasta",
      agendaKicker: "Agenda de ejemplo",
      agendaTitle: "Vista de agenda",
      agendaNote:
        "Los bloques son un ejemplo de cómo se acomodan los servicios en el día. Consulta la disponibilidad real al reservar.",
      agendaSample: "Ejemplo",
      agendaColumn: "Disponibilidad",
      agendaBook: "Ver horarios reales",
      railStatusLabel: "Estado",
      railToday: "Horario de hoy",
      railAddress: "Dirección",
      railPhone: "Teléfono",
      railWhatsApp: "WhatsApp",
    },
    services: {
      kicker: terms.services,
      title: `${terms.services} y precios`,
      note: `Precios en ${currency}. La duración de cada ${service} se confirma al reservar.`,
      book: "Reservar",
      bookAriaPrefix: "Reservar",
      fallbackDescription: "Consulta detalles al reservar.",
      freeLabel: "Sin costo",
      durationUnit: "min",
      emptyTitle: `Aún no hay ${services} publicados`,
      emptyNote: `Contáctanos para conocer la disponibilidad de ${appointment}.`,
      tableHeadService: terms.service,
      tableHeadCategory: "Categoría",
      tableHeadDuration: "Duración",
      tableHeadPrice: "Precio",
      tableHeadAction: "Reservar",
    },
    team: {
      kicker: terms.professionals,
      title: `${terms.professionals} que te atienden`,
      note: `Elige a tu ${professional} al reservar o deja que te asignemos al primero con lugar.`,
      roleFallback: terms.professional,
      bookWith: "Reservar con",
      bioFallback: `Conoce más de tu ${professional} al reservar.`,
    },
    reviews: {
      kicker: "Reseñas",
      title: `Lo que dicen nuestros ${customers}`,
      note: `Comentarios de ${customers} que ya reservaron su ${appointment}.`,
      averageLabel: "Promedio",
      basedOn: "Basado en",
      ratingUnit: "de 5",
      authorRole: customer,
    },
    space: {
      kicker: "El espacio",
      title: "Nuestra historia",
      note: `Así trabaja ${name}.`,
      storyFallback: `${name} atiende con reserva previa.`,
      hoursTitle: "Horario",
      hoursKicker: "Horarios",
      manifestoTitle: "Un espacio pensado para ti.",
      manifestoNote: `Cada ${service} tiene su tiempo y su ritmo.`,
      manifestoPoints: [
        "Atención con reserva previa",
        "Agenda en línea todo el día",
        `Confirmación inmediata de tu ${appointment}`,
      ],
      mapTitle: "Cómo llegar",
      mapNote: `Ubicación, horario y medios de contacto de ${name}.`,
      contactTitle: "Contacto",
      followTitle: "Redes",
    },
    hours: {
      kicker: "Horarios y ubicación",
      title: "Cuándo y dónde",
      note: `${name} te espera con reserva previa.`,
      today: "Hoy",
      todayTitle: "Hoy y esta semana",
      nextTitle: "Próximos días",
      closed: "Cerrado",
      closedNow: "Cerrado ahora",
      openNow: "Abierto ahora",
      weeklyTitle: "Horario semanal",
      leadTimeLabel: "Reserva con",
      leadTimeNote: "de antelación",
      railTitle: "Horario y ubicación",
      addressLabel: "Dirección",
      hoursLabel: "Horario",
      noHours: "Horario por confirmar.",
    },
    contact: {
      kicker: "Reservas",
      title: `¿Reservamos tu próxima ${appointment} en ${name}?`,
      note: `${name} atiende con reserva previa.`,
      closeTitle: `Agenda tu próxima ${appointment}`,
      closeNote: `Elige el ${service}, día y hora; te confirmamos al instante.`,
      whatsappTitle: "Escríbenos por WhatsApp",
      whatsappNote: `Cuéntanos qué ${service} buscas y te ayudamos a agendar tu ${appointment}.`,
      whatsappMissing: `Escríbenos por teléfono o agenda tu ${appointment} en línea.`,
      whatsappCta: "Abrir WhatsApp",
      visitTitle: "Visítanos",
      visitNote: `Te esperamos en ${name}.`,
      addressLabel: "Dirección",
      phoneLabel: "Teléfono",
      scheduleLabel: "Horario",
    },
    booking: {
      service: terms.service,
      serviceFallback: `Elige un ${service}`,
      date: "Fecha",
      time: "Hora",
      chooseDate: "Elige fecha",
      chooseTime: "Elige hora",
      sheetKicker: `Reservar en ${name}`,
      confirmedKicker: "Reserva confirmada",
      confirmedTitle: "Nos vemos pronto",
      confirmedHeading: `${capitalize(terms.appointment)} confirmada`,
      confirmedText: `Te esperamos en ${name}. Guarda este código para identificarte.`,
      stepService: `Elige tu ${service}`,
      stepStaff: "¿Con quién?",
      stepDateTime: "Fecha y hora",
      stepDetails: "Tus datos",
      availableServices: `${terms.services} disponibles`,
      staffAny: "Cualquiera disponible",
      staffAnyNote: "Te asignamos al primero con lugar",
      staffChoose: "O elige a alguien",
      staffAssignedSuffix: "(asignado)",
      daysAhead: "Próximos 7 días",
      loadingDays: "Consultando agenda…",
      loadingSlots: "Buscando horarios…",
      noSlots: "No quedan horarios para ese día. Prueba con otra fecha.",
      closed: "cerrado",
      free: "libres",
      noCapacity: "sin cupo",
      professional: terms.professional,
      nameLabel: "Nombre completo",
      namePlaceholder: "Ej. Juan Pérez",
      phoneLabel: "Teléfono / WhatsApp",
      phonePlaceholder: "+52 55 1234 5678",
      emailLabel: "Correo (opcional)",
      emailPlaceholder: "tu@correo.com",
      notesLabel: "Notas (opcional)",
      notesPlaceholder: "Preferencias, alergias, referencias…",
      summaryService: terms.service,
      summaryProfessional: terms.professional,
      summaryDate: "Fecha",
      summaryTime: "Hora",
      summaryDuration: "Duración",
      summaryTotal: "Total",
      nameRequiredError: "Necesitamos tu nombre y un teléfono de contacto.",
      back: "Atrás",
      next: "Continuar",
      confirming: "Confirmando…",
      confirm: `Confirmar ${appointment}`,
      done: "Listo",
      closeLabel: "Cerrar reserva",
    },
  };
}

/** Título del hero sin partir la última palabra en cursivas. */
export function getHeroTitle(tenant: {
  name: string;
  tagline?: string | null;
}): string {
  return tenant.tagline?.trim() || tenant.name;
}

/** Formatea el tiempo mínimo de reserva (min/h). */
export function formatLeadTime(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "0 min";
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest > 0 ? `${hours} h ${rest} min` : `${hours} h`;
  }
  return `${minutes} min`;
}
