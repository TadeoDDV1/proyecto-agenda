"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import styles from "./EntriesSection.module.css";

const CHANNELS = [
  { id: "whatsapp", label: "WhatsApp", origin: "WhatsApp" },
  { id: "web", label: "Página web", origin: "Web" },
  { id: "mostrador", label: "Mostrador", origin: "Mostrador" },
] as const;

type ChannelId = (typeof CHANNELS)[number]["id"];
type Origin = (typeof CHANNELS)[number]["origin"];

function WhatsAppArtifact() {
  return (
    <div className={`${styles.artifact} ${styles.chat}`}>
      <div className={styles.artifactHead}>
        <span className={styles.artifactName}>WhatsApp del negocio</span>
        <span className={styles.mono}>10:42</span>
      </div>
      <div className={styles.thread}>
        <div className={`${styles.bubble} ${styles.incoming}`}>
          Hola, ¿hay corte + barba hoy a las 11:30?
          <span className={styles.bubbleTime}>10:42</span>
        </div>
        <div className={`${styles.bubble} ${styles.outgoing}`}>
          Sí. Valentina tiene 11:30 libre. ¿Te lo agendo?
          <span className={styles.bubbleTime}>10:42</span>
        </div>
        <div className={`${styles.bubble} ${styles.incoming}`}>
          Va, sí.
          <span className={styles.bubbleTime}>10:43</span>
        </div>
        <div className={`${styles.bubble} ${styles.outgoing}`}>
          Listo: corte + barba hoy a las 11:30 con Valentina. Te esperamos.
          <span className={styles.bubbleTime}>10:43</span>
        </div>
      </div>
      <div className={styles.artifactFoot}>
        <span className={styles.okNote}>Cita guardada en la agenda</span>
        <span className={styles.mono}>Origen WhatsApp</span>
      </div>
    </div>
  );
}

function WebArtifact() {
  return (
    <div className={`${styles.artifact} ${styles.sheet}`}>
      <div className={styles.artifactHead}>
        <span className={styles.artifactName}>Reserva en línea</span>
        <span className={styles.available}>Hueco disponible</span>
      </div>
      <div className={styles.sheetBody}>
        <p className={styles.sheetTitle}>Corte + barba</p>
        <dl className={styles.sheetRows}>
          <div>
            <dt>Profesional</dt>
            <dd>Valentina</dd>
          </div>
          <div>
            <dt>Día</dt>
            <dd>Hoy</dd>
          </div>
          <div>
            <dt>Hora</dt>
            <dd className={styles.mono}>11:30</dd>
          </div>
          <div>
            <dt>Duración</dt>
            <dd className={styles.mono}>60 min</dd>
          </div>
          <div>
            <dt>Precio</dt>
            <dd className={styles.mono}>$450</dd>
          </div>
        </dl>
      </div>
      <div className={styles.sheetFoot}>
        <span className={styles.mockPrimary}>Confirmar reserva</span>
        <span className={styles.artifactNote}>
          La página muestra solo horarios libres de la agenda real.
        </span>
      </div>
    </div>
  );
}

function CounterArtifact() {
  return (
    <div className={`${styles.artifact} ${styles.ticket}`}>
      <div className={styles.artifactHead}>
        <span className={styles.artifactName}>Mostrador</span>
        <span className={styles.mono}>11:28</span>
      </div>
      <div className={styles.ticketBody}>
        <p className={styles.ticketTime}>11:30</p>
        <p className={styles.ticketTitle}>Corte + barba con Valentina</p>
        <dl className={styles.ticketRows}>
          <div>
            <dt>Cliente</dt>
            <dd>Luis M.</dd>
          </div>
          <div>
            <dt>Registró</dt>
            <dd>Recepción</dd>
          </div>
          <div>
            <dt>Pago</dt>
            <dd>En el local</dd>
          </div>
        </dl>
      </div>
      <div className={styles.ticketPerforation} aria-hidden="true" />
      <div className={styles.artifactFoot}>
        <span className={styles.okNote}>Cita creada en el tablero</span>
        <span className={styles.mono}>Origen Mostrador</span>
      </div>
    </div>
  );
}

function SlotBoard({ origin }: { origin: Origin }) {
  return (
    <div className={styles.slotBoard}>
      <div className={styles.slotTop}>
        <span className={styles.slotTitle}>Misma agenda, hoy</span>
        <span className={styles.mono}>11:20</span>
      </div>
      <div className={styles.slotHead} aria-hidden="true">
        <span />
        <span>Mateo</span>
        <span>Valentina</span>
        <span>Lucas</span>
      </div>
      <div className={styles.slotBody}>
        <div className={styles.slotRail} aria-hidden="true">
          <span className={styles.railFirst}>11:00</span>
          <span style={{ top: "25%" }}>11:30</span>
          <span style={{ top: "50%" }}>12:00</span>
          <span style={{ top: "75%" }}>12:30</span>
          <span className={styles.railLast}>13:00</span>
        </div>
        <div className={styles.slotCols}>
          <div className={styles.slotCol}>
            <div className={styles.slotBlock} style={{ top: "50%", height: "25%" }}>
              <span className={styles.slotBlockTime}>12:00</span>
              <span className={styles.slotBlockTitle}>Fade</span>
            </div>
            <div className={styles.slotBlock} style={{ top: "75%", height: "25%" }}>
              <span className={styles.slotBlockTime}>12:30</span>
              <span className={styles.slotBlockTitle}>Corte clásico</span>
            </div>
          </div>
          <div className={styles.slotCol}>
            <div
              className={`${styles.slotBlock} ${styles.slotBlockActive}`}
              style={{ top: "25%", height: "50%" }}
            >
              <div className={styles.slotBlockRow}>
                <span className={styles.slotBlockTime}>11:30 a 12:30</span>
                <span className={styles.slotOrigin}>{origin}</span>
              </div>
              <span className={styles.slotBlockTitle}>Corte + barba</span>
              <span className={styles.slotBlockMeta}>60 min, $450</span>
            </div>
          </div>
          <div className={styles.slotCol}>
            <div className={styles.slotBlock} style={{ top: "25%", height: "25%" }}>
              <span className={styles.slotBlockTime}>11:30</span>
              <span className={styles.slotBlockTitle}>Afeitado</span>
            </div>
          </div>
          <div className={styles.slotLines} aria-hidden="true">
            {[25, 50, 75].map((pct) => (
              <span key={pct} className={styles.slotLine} style={{ top: `${pct}%` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EntriesSection() {
  const [active, setActive] = useState<ChannelId>("whatsapp");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % CHANNELS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + CHANNELS.length) % CHANNELS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = CHANNELS.length - 1;
    else return;
    event.preventDefault();
    setActive(CHANNELS[next].id);
    tabRefs.current[next]?.focus();
  }

  const current = CHANNELS.find((channel) => channel.id === active) ?? CHANNELS[0];

  return (
    <section id="producto" className={styles.section} aria-labelledby="producto-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id="producto-title" className={styles.title}>
            Un tablero, tres entradas.
          </h2>
          <p className={styles.lead}>
            La misma cita puede entrar por WhatsApp, por tu página o en el mostrador. Cae en la
            misma rejilla y bloquea el mismo hueco para todos.
          </p>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Canal por el que entra la cita">
          {CHANNELS.map((channel, index) => {
            const selected = channel.id === active;
            return (
              <button
                key={channel.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`tab-${channel.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${channel.id}`}
                tabIndex={selected ? 0 : -1}
                className={`${styles.tab} ${selected ? styles.tabActive : ""}`}
                onClick={() => setActive(channel.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {channel.label}
              </button>
            );
          })}
        </div>

        <div
          className={styles.panel}
          id={`panel-${active}`}
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          tabIndex={0}
        >
          <div className={styles.artifactCol}>
            {active === "whatsapp" ? <WhatsAppArtifact /> : null}
            {active === "web" ? <WebArtifact /> : null}
            {active === "mostrador" ? <CounterArtifact /> : null}
          </div>
          <div className={styles.boardSide}>
            <SlotBoard origin={current.origin} />
            <p className={styles.boardNote}>
              Entre por donde entre, ocupa el mismo hueco de 11:30 a 12:30 con Valentina y lo
              bloquea para los otros dos canales.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
