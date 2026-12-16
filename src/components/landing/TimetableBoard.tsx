"use client";

import { useState, type CSSProperties } from "react";
import styles from "./TimetableBoard.module.css";

type Origin = "Web" | "WhatsApp" | "Mostrador";
type BlockStatus = "confirmada" | "pendiente" | "descanso";

interface BoardBlock {
  col: number;
  /** Minutos desde las 09:00. */
  start: number;
  /** Minutos desde las 09:00. */
  end: number;
  title: string;
  origin?: Origin;
  status: BlockStatus;
}

interface BoardGiro {
  id: string;
  selectorLabel: string;
  label: string;
  accent: string;
  teamLabel: string;
  staff: { name: string; role: string }[];
  blocks: BoardBlock[];
  nextFree: string;
  summary: string;
}

const DAY_START = 9;
const DAY_MINUTES = 240;
const NOW_MINUTES = 140; // 11:20
const HOURS = [9, 10, 11, 12, 13];

const GIROS: BoardGiro[] = [
  {
    id: "barberia",
    selectorLabel: "Barbería",
    label: "Barbería",
    accent: "#C2410C",
    teamLabel: "3 barberos en turno",
    staff: [
      { name: "Mateo", role: "Barbero" },
      { name: "Valentina", role: "Barbera" },
      { name: "Lucas", role: "Barbero senior" },
    ],
    blocks: [
      { col: 0, start: 0, end: 40, title: "Corte + barba", origin: "WhatsApp", status: "confirmada" },
      { col: 0, start: 75, end: 105, title: "Arreglo de barba", origin: "Web", status: "confirmada" },
      { col: 0, start: 165, end: 210, title: "Fade / degradado", origin: "Mostrador", status: "confirmada" },
      { col: 1, start: 30, end: 60, title: "Corte clásico", origin: "Web", status: "confirmada" },
      { col: 1, start: 90, end: 135, title: "Corte + barba", origin: "WhatsApp", status: "confirmada" },
      { col: 1, start: 180, end: 210, title: "Peinado", origin: "Web", status: "pendiente" },
      { col: 2, start: 15, end: 60, title: "Corte clásico", origin: "Mostrador", status: "confirmada" },
      { col: 2, start: 90, end: 120, title: "Corte niño", origin: "WhatsApp", status: "confirmada" },
      { col: 2, start: 150, end: 180, title: "Afeitado tradicional", origin: "Web", status: "confirmada" },
      { col: 2, start: 210, end: 240, title: "Fade / degradado", origin: "Mostrador", status: "confirmada" },
    ],
    nextFree: "Próximo hueco: 11:30 con Valentina",
    summary: "10 citas en el día, 1 por confirmar",
  },
  {
    id: "dental",
    selectorLabel: "Dental",
    label: "Clínica dental",
    accent: "#0F766E",
    teamLabel: "3 doctores en turno",
    staff: [
      { name: "Dra. Ríos", role: "Odontología general" },
      { name: "Dr. Mena", role: "Ortodoncia" },
      { name: "Dra. Lozano", role: "Estética dental" },
    ],
    blocks: [
      { col: 0, start: 0, end: 45, title: "Primera visita", origin: "Web", status: "confirmada" },
      { col: 0, start: 60, end: 105, title: "Limpieza dental", origin: "WhatsApp", status: "confirmada" },
      { col: 0, start: 150, end: 180, title: "Control preventivo", origin: "Web", status: "confirmada" },
      { col: 1, start: 30, end: 60, title: "Ortodoncia", origin: "WhatsApp", status: "confirmada" },
      { col: 1, start: 90, end: 120, title: "Ajuste de ortodoncia", origin: "Mostrador", status: "confirmada" },
      { col: 1, start: 150, end: 195, title: "Estudio de ortodoncia", origin: "Web", status: "confirmada" },
      { col: 2, start: 15, end: 75, title: "Blanqueamiento", origin: "Web", status: "confirmada" },
      { col: 2, start: 105, end: 150, title: "Limpieza dental", origin: "Mostrador", status: "confirmada" },
      { col: 2, start: 180, end: 240, title: "Blanqueamiento", origin: "WhatsApp", status: "pendiente" },
    ],
    nextFree: "Próximo hueco: 12:00 con Dra. Ríos",
    summary: "9 consultas en el día, 1 por confirmar",
  },
  {
    id: "spa",
    selectorLabel: "Spa",
    label: "Spa y bienestar",
    accent: "#4D7C5F",
    teamLabel: "3 terapeutas en turno",
    staff: [
      { name: "Camila", role: "Masajes" },
      { name: "Diego", role: "Faciales" },
      { name: "Sofía", role: "Rituales" },
    ],
    blocks: [
      { col: 0, start: 0, end: 60, title: "Masaje relajante", origin: "WhatsApp", status: "confirmada" },
      { col: 0, start: 75, end: 135, title: "Masaje descontracturante", origin: "Web", status: "confirmada" },
      { col: 0, start: 165, end: 225, title: "Masaje con piedras", origin: "Mostrador", status: "confirmada" },
      { col: 1, start: 30, end: 90, title: "Facial hidratante", origin: "Web", status: "confirmada" },
      { col: 1, start: 120, end: 165, title: "Exfoliación corporal", origin: "WhatsApp", status: "confirmada" },
      { col: 1, start: 195, end: 240, title: "Facial hidratante", origin: "Web", status: "pendiente" },
      { col: 2, start: 30, end: 60, title: "Exfoliación corporal", origin: "Mostrador", status: "confirmada" },
      { col: 2, start: 75, end: 165, title: "Ritual de spa", origin: "Web", status: "confirmada" },
      { col: 2, start: 195, end: 225, title: "Descanso", status: "descanso" },
    ],
    nextFree: "Próximo hueco: 11:45 con Camila",
    summary: "8 citas en el día, 1 descanso",
  },
];

function formatTime(minutesFromNine: number) {
  const total = DAY_START * 60 + minutesFromNine;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function TimetableBoard() {
  const [activeId, setActiveId] = useState(GIROS[0].id);
  const giro = GIROS.find((item) => item.id === activeId) ?? GIROS[0];

  const boardStyle = {
    "--giro-accent": giro.accent,
    "--now-top": `${(NOW_MINUTES / DAY_MINUTES) * 100}%`,
  } as CSSProperties;

  return (
    <div className={styles.board} style={boardStyle}>
      <div className={styles.toolbar}>
        <div
          className={styles.giroSwitch}
          role="group"
          aria-label="Elegir giro para el tablero de ejemplo"
        >
          {GIROS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.giroBtn}
              aria-pressed={item.id === activeId}
              onClick={() => setActiveId(item.id)}
            >
              {item.selectorLabel}
            </button>
          ))}
        </div>
        <p className={styles.date}>Hoy, 11:20</p>
      </div>

      <div className={styles.meta}>
        <div>
          <h2 className={styles.heading}>Agenda de hoy</h2>
          <p className={styles.sub} aria-live="polite">
            {giro.label}, {giro.teamLabel}
          </p>
        </div>
        <p className={styles.count}>{giro.summary}</p>
      </div>

      <p className={styles.scrollHint} aria-hidden="true">
        Desliza el tablero para ver a todo el equipo
      </p>

      <div
        className={styles.scroll}
        tabIndex={0}
        role="region"
        aria-label={`Tablero de horarios de ${giro.label}. Si el contenido no cabe, desplázate horizontalmente.`}
      >
        <div className={styles.grid}>
          <div className={styles.headRow}>
            <div className={styles.corner} aria-hidden="true" />
            {giro.staff.map((person) => (
              <div key={person.name} className={styles.staffCell}>
                <span className={styles.staffName}>{person.name}</span>
                <span className={styles.staffRole}>{person.role}</span>
              </div>
            ))}
          </div>

          <div className={styles.bodyRow}>
            <div className={styles.rail} aria-hidden="true">
              {HOURS.map((hour) => (
                <span
                  key={hour}
                  className={styles.hourLabel}
                  style={{ top: `${((hour - DAY_START) / 4) * 100}%` }}
                >
                  {String(hour).padStart(2, "0")}:00
                </span>
              ))}
            </div>

            <div className={styles.cols}>
              {giro.staff.map((person, colIndex) => (
                <div
                  key={colIndex}
                  className={styles.col}
                  style={{ "--col": colIndex } as CSSProperties}
                >
                  {giro.blocks
                    .filter((block) => block.col === colIndex)
                    .map((block) => (
                      <div
                        key={`${block.title}-${block.start}-${block.col}`}
                        className={styles.blockSlot}
                        style={{
                          top: `${(block.start / DAY_MINUTES) * 100}%`,
                          height: `${((block.end - block.start) / DAY_MINUTES) * 100}%`,
                        }}
                      >
                        <div
                          className={`${styles.block} ${styles[block.status]}`}
                          title={`${block.title}, ${formatTime(block.start)} a ${formatTime(block.end)}${
                            block.origin ? `, entró por ${block.origin}` : ""
                          }${block.status === "pendiente" ? ", por confirmar" : ""}`}
                        >
                          <div className={styles.blockTop}>
                            <span className={styles.blockTime}>{formatTime(block.start)}</span>
                            {block.origin ? (
                              <span className={styles.origin}>{block.origin}</span>
                            ) : null}
                          </div>
                          <p className={styles.blockTitle}>{block.title}</p>
                          {block.status === "pendiente" ? (
                            <span className={styles.srOnly}>Por confirmar</span>
                          ) : null}
                        </div>
                      </div>
                    ))}
                </div>
              ))}

              <div className={styles.hourLines} aria-hidden="true">
                {[25, 50, 75].map((pct, index) => (
                  <span
                    key={pct}
                    className={styles.hourRule}
                    style={{ top: `${pct}%`, "--i": index } as CSSProperties}
                  />
                ))}
              </div>
            </div>

            <div className={styles.nowLine} aria-hidden="true">
              <span className={styles.nowRule} />
              <span className={styles.nowLabel}>11:20</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <p className={styles.nextFree}>
          <span className={styles.freeSquare} aria-hidden="true" />
          {giro.nextFree}
        </p>
        <p className={styles.footerSummary}>{giro.summary}</p>
      </div>
    </div>
  );
}
