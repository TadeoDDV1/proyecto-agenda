import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BrandMark } from "@/components/BrandMark";
import { TimetableBoard } from "@/components/landing/TimetableBoard";
import { EntriesSection } from "@/components/landing/EntriesSection";
import { VerticalsRail } from "@/components/landing/VerticalsRail";
import { PageTemplatePreview } from "@/components/landing/PageTemplatePreview";
import styles from "@/components/landing/Landing.module.css";

// La portada consulta el tenant demo para el CTA: se renderiza en cada
// petición. Sin esto, Next intenta prerenderizarla y el build exige una base
// de datos accesible (falla en Docker y en CI).
export const dynamic = "force-dynamic";

function QrMark() {
  const size = 15;
  const finders: Array<[number, number]> = [
    [0, 0],
    [10, 0],
    [0, 10],
  ];
  const inFinder = (x: number, y: number) =>
    finders.some(([fx, fy]) => x >= fx && x < fx + 5 && y >= fy && y < fy + 5);

  const cells: Array<[number, number]> = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (inFinder(x, y)) continue;
      if ((x * 7 + y * 11 + x * y * 3) % 5 < 2) cells.push([x, y]);
    }
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
      <rect width={size} height={size} fill="#F8F8F4" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#121412" />
      ))}
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="5" height="5" fill="#121412" />
          <rect x={x + 1} y={y + 1} width="3" height="3" fill="#F8F8F4" />
          <rect x={x + 2} y={y + 2} width="1" height="1" fill="#121412" />
        </g>
      ))}
    </svg>
  );
}

export default async function HomePage() {
  const demoTenant = await prisma.tenant.findFirst({
    where: { slug: "barberia-vintage" },
  });

  const demoHref = demoTenant ? `/b/${demoTenant.slug}` : "/register";
  const currentYear = new Date().getFullYear();

  return (
    <div className={styles.page}>
      <a href="#contenido" className={styles.skip}>
        Saltar al contenido
      </a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Pauta, inicio">
            <BrandMark size={30} />
            <span className={styles.brandWord}>Pauta</span>
          </Link>

          <nav aria-label="Secciones" className={styles.nav}>
            <a href="#producto">Producto</a>
            <a href="#giros">Giros</a>
            <a href="#pagina">Página</a>
            <a href="#demo">Demo</a>
          </nav>

          <div className={styles.headerActions}>
            <Link href="/login" className={styles.loginLink}>
              Iniciar sesión
            </Link>
            <Link href="/register" className={styles.primaryBtn}>
              Crear mi página
            </Link>
          </div>
        </div>
      </header>

      <main id="contenido" className={styles.main}>
        {/* Hero-tablero */}
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <h1 id="hero-title" className={styles.heroTitle}>
              Tu agenda, sin huecos ni citas dobles.
            </h1>
            <p className={styles.heroLead}>
              Pauta reúne la reserva web, WhatsApp y mostrador en un tablero por profesional. Tú
              defines horarios y descansos; el sistema rechaza cualquier cruce.
            </p>
            <div className={styles.heroActions}>
              <Link href="/register" className={styles.primaryBtnLg}>
                Abrir mi agenda
              </Link>
              <Link href={demoHref} className={styles.secondaryBtnLg}>
                Ver tablero real
              </Link>
            </div>
            <p className={styles.heroNote}>
              14 giros con catálogo inicial. Sin tarjeta para empezar.
            </p>
          </div>

          <div className={styles.heroBoard}>
            <TimetableBoard />
          </div>
        </section>

        <EntriesSection />

        <VerticalsRail />

        {/* Tu página, hecha a tu medida */}
        <section id="pagina" className={styles.pagina} aria-labelledby="pagina-title">
          <div className={styles.container}>
            <div className={styles.pageSplit}>
              <div className={styles.pageCopy}>
                <h2 id="pagina-title" className={styles.sectionTitle}>
                  Tu página,{" "}
                  <span className={styles.editorialWord}>hecha a tu medida</span>
                </h2>
                <p className={styles.pageLead}>
                  Con la suscripción de página eliges plantilla, secciones y color. Tu micrositio
                  sale con tu nombre, tu catálogo y tu acento, sin repetir el diseño de otro
                  negocio del mismo giro. Publícalo y recibe reservas ahí mismo.
                </p>

                <ol className={styles.steps}>
                  <li>
                    <span className={styles.stepNum}>01</span>
                    <div>
                      <strong className={styles.stepTitle}>Elige la plantilla</strong>
                      <p className={styles.stepText}>
                        Estudio, Clínica, Compacta o Ritual según el oficio y el tono del negocio.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.stepNum}>02</span>
                    <div>
                      <strong className={styles.stepTitle}>Ajusta secciones y color</strong>
                      <p className={styles.stepText}>
                        Tu diseño y tu paleta quedan reservados: otro negocio del mismo giro no
                        puede repetirlos.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.stepNum}>03</span>
                    <div>
                      <strong className={styles.stepTitle}>Publica y recibe reservas</strong>
                      <p className={styles.stepText}>
                        La página toma la disponibilidad real y confirma citas en la misma agenda.
                      </p>
                    </div>
                  </li>
                </ol>

                <div className={styles.actions}>
                  <Link href="/register" className={styles.primaryBtnLg}>
                    Crear mi página
                  </Link>
                  <Link href={demoHref} className={styles.secondaryBtnLg}>
                    Ver ejemplo
                  </Link>
                </div>
              </div>

              <div className={styles.pagesWall}>
                <PageTemplatePreview />
              </div>
            </div>
          </div>
        </section>

        {/* Operación sin citas dobles y WhatsApp */}
        <section className={styles.ops} aria-labelledby="operacion-title">
          <div className={styles.container}>
            <div className={styles.opRow}>
              <div className={styles.opCopy}>
                <h2 id="operacion-title" className={styles.sectionTitle}>
                  Sin citas dobles, aunque entren tres a la vez.
                </h2>
                <p className={styles.opLead}>
                  Cada cita ocupa un profesional y una franja exacta. El sistema revisa turnos,
                  descansos y duración antes de confirmar, y la base de datos rechaza cualquier
                  cruce.
                </p>
                <ul className={styles.rules}>
                  <li>
                    <span className={styles.ruleLabel}>Zona horaria</span>
                    <p className={styles.ruleText}>
                      La agenda usa la zona IANA del negocio. Un cliente que reserva desde otra
                      ciudad ve la hora correcta.
                    </p>
                  </li>
                  <li>
                    <span className={styles.ruleLabel}>Turnos y descansos</span>
                    <p className={styles.ruleText}>
                      Cada profesional tiene horario y pausas. El hueco se calcula con la
                      duración exacta del servicio.
                    </p>
                  </li>
                  <li>
                    <span className={styles.ruleLabel}>Cruce bloqueado</span>
                    <p className={styles.ruleText}>
                      PostgreSQL impide que dos citas ocupen el mismo lugar a la misma hora,
                      aunque lleguen en el mismo segundo.
                    </p>
                  </li>
                </ul>
              </div>

              <div className={styles.opVisual}>
                <figure className={styles.conflict}>
                  <div className={styles.panelHead}>
                    <span className={styles.panelTitle}>Valentina, hoy</span>
                    <span className={styles.mono}>10:00 a 11:30</span>
                  </div>
                  <div
                    className={styles.conflictBody}
                    role="img"
                    aria-label="Ejemplo de agenda: la solicitud de 10:30 a 11:00 se rechaza porque se cruza con una cita confirmada de 10:00 a 10:45; queda ofrecido el hueco de 11:00 a 11:30."
                  >
                    <div className={styles.conflictRail} aria-hidden="true">
                      <span>10:00</span>
                      <span>10:30</span>
                      <span>11:00</span>
                      <span>11:30</span>
                    </div>
                    <div className={styles.conflictCol}>
                      <div className={styles.conflictExisting}>
                        <span className={styles.mono}>10:00 a 10:45</span>
                        <strong>Corte + barba</strong>
                        <span className={styles.originTag}>Web, confirmada</span>
                      </div>
                      <div className={styles.conflictRejected}>
                        <span className={styles.mono}>10:30 a 11:00</span>
                        <strong>Corte clásico</strong>
                        <span className={styles.rejectTag}>Rechazada, se cruza 15 min</span>
                      </div>
                      <div className={styles.conflictOffer}>
                        <span className={styles.mono}>11:00 a 11:30</span>
                        <strong>Hueco que se ofrece</strong>
                      </div>
                    </div>
                  </div>
                  <figcaption className={styles.figCaption}>
                    Dos solicitudes simultáneas no pueden ganar el mismo lugar. La segunda recibe
                    el siguiente hueco libre.
                  </figcaption>
                </figure>
              </div>
            </div>

            <div className={`${styles.opRow} ${styles.opRowReverse}`}>
              <div className={styles.opCopy}>
                <h2 className={styles.sectionTitle}>Tu WhatsApp agenda de verdad.</h2>
                <p className={styles.opLead}>
                  El bot consulta la misma disponibilidad que la web y el mostrador. Ofrece solo
                  huecos libres, confirma, mueve o cancela citas y deja el registro en el tablero.
                </p>
                <ul className={styles.rules}>
                  <li>
                    <span className={styles.ruleLabel}>Horarios reales</span>
                    <p className={styles.ruleText}>
                      No responde con una lista fija: lee el catálogo, los profesionales y los
                      descansos del día.
                    </p>
                  </li>
                  <li>
                    <span className={styles.ruleLabel}>Cita registrada</span>
                    <p className={styles.ruleText}>
                      Cada reserva del chat entra con origen WhatsApp y bloquea el hueco para los
                      demás canales.
                    </p>
                  </li>
                  <li>
                    <span className={styles.ruleLabel}>Traspaso a persona</span>
                    <p className={styles.ruleText}>
                      Si el mensaje se sale del guion, la conversación pasa al equipo en lugar de
                      inventar una respuesta.
                    </p>
                  </li>
                </ul>

                <div className={styles.qrConnect}>
                  <div className={styles.qrBox} aria-hidden="true">
                    <QrMark />
                  </div>
                  <div>
                    <p className={styles.qrTitle}>
                      <span className={styles.statusDot} aria-hidden="true" />
                      Vincula tu número con un código QR
                    </p>
                    <p className={styles.qrText}>
                      Escanea el código desde el panel y el bot empieza a contestar con la
                      disponibilidad del negocio.
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.opVisual}>
                <figure className={styles.waReceipt}>
                  <div className={styles.panelHead}>
                    <span className={styles.panelTitle}>WhatsApp del negocio</span>
                    <span className={styles.mono}>10:42</span>
                  </div>
                  <div
                    className={styles.waThread}
                    role="img"
                    aria-label="Conversación de ejemplo: una paciente pregunta por limpieza dental, el bot ofrece 10:00 con la Dra. Ríos o 12:30 con el Dr. Mena, la paciente elige 10:00 y el bot confirma la cita para mañana."
                  >
                    <div className={`${styles.bubble} ${styles.incoming}`}>
                      Hola, ¿tienen limpieza dental mañana?
                      <span className={styles.bubbleTime}>10:42</span>
                    </div>
                    <div className={`${styles.bubble} ${styles.outgoing}`}>
                      Sí. Mañana hay 10:00 con la Dra. Ríos o 12:30 con el Dr. Mena. ¿Cuál te
                      acomoda?
                      <span className={styles.bubbleTime}>10:42</span>
                    </div>
                    <div className={`${styles.bubble} ${styles.incoming}`}>
                      10:00
                      <span className={styles.bubbleTime}>10:43</span>
                    </div>
                    <div className={`${styles.bubble} ${styles.outgoing}`}>
                      Listo: limpieza dental mañana a las 10:00 con la Dra. Ríos. Te mando un
                      recordatorio un día antes.
                      <span className={styles.bubbleTime}>10:43</span>
                    </div>
                  </div>
                  <div className={styles.receiptFoot}>
                    <span className={styles.okNote}>Cita guardada en la agenda</span>
                    <span className={styles.mono}>Origen WhatsApp</span>
                  </div>
                  <figcaption className={styles.figCaption}>
                    Conversación de ejemplo. Cada respuesta consulta los huecos reales del
                    tablero.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* Demo CTA */}
        <section id="demo" className={styles.demo} aria-labelledby="demo-title">
          <div className={styles.container}>
            <div className={styles.demoGrid}>
              <div>
                <h2 id="demo-title" className={styles.demoTitle}>
                  Prueba la demo con una barbería real.
                </h2>
                <p className={styles.demoLead}>
                  La demo es un negocio precargado: entra a reservar como cliente o abre el panel
                  para ver la agenda por dentro.
                </p>
              </div>

              <div className={styles.demoAction}>
                <label htmlFor="demo-url" className={styles.demoLabel}>
                  Dirección de la demo
                </label>
                <input
                  id="demo-url"
                  className={styles.demoField}
                  value="/b/barberia-vintage"
                  readOnly
                  spellCheck={false}
                />
                <div className={styles.demoButtons}>
                  <Link href={demoHref} className={styles.primaryBtnLg}>
                    Reservar en la demo
                  </Link>
                  <Link href="/admin" className={styles.secondaryBtnLg}>
                    Abrir panel
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <Link href="/" className={styles.brand} aria-label="Pauta, inicio">
                <BrandMark size={30} />
                <span className={styles.brandWord}>Pauta</span>
              </Link>
              <p>
                Agenda, página pública y WhatsApp para negocios que viven de citas. Una sola
                disponibilidad para tu equipo y tus clientes.
              </p>
            </div>

            <div className={styles.footerCols}>
              <div>
                <p className={styles.footerHeading}>Producto</p>
                <ul>
                  <li>
                    <a href="#producto">Tablero</a>
                  </li>
                  <li>
                    <a href="#giros">Giros</a>
                  </li>
                  <li>
                    <a href="#pagina">Mi página</a>
                  </li>
                  <li>
                    <Link href={demoHref}>Demo</Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className={styles.footerHeading}>Cuenta</p>
                <ul>
                  <li>
                    <Link href="/login">Entrar</Link>
                  </li>
                  <li>
                    <Link href="/register">Crear cuenta</Link>
                  </li>
                  <li>
                    <Link href="/admin">Panel</Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <p>© {currentYear} Pauta.</p>
            <p>Agenda para negocios que viven de citas.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
