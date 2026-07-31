import React from "react";
import { COLORS, FONT, MONO } from "../theme";
import type { Pt } from "../data/lineups";

type Zone = {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  /** Ключевые для ролика зоны подсвечиваем чуть ярче */
  key?: boolean;
};

/**
 * Схематичный радар Mirage. Пропорции упрощены: задача — читаемость
 * направлений и связок, а не пиксельная точность оригинальной карты.
 */
const ZONES: Zone[] = [
  { x: 90, y: 150, w: 300, h: 270, label: "ПЛЕНТ A", key: true },
  { x: 200, y: 420, w: 130, h: 185, label: "PALACE", key: true },
  { x: 130, y: 605, w: 200, h: 265, label: "РАМПА", key: true },
  { x: 330, y: 850, w: 370, h: 125, label: "T-СПАВН" },
  { x: 390, y: 170, w: 80, h: 80, label: "STAIRS", key: true },
  { x: 390, y: 255, w: 80, h: 80, label: "CONN", key: true },
  { x: 480, y: 195, w: 120, h: 125, label: "JUNGLE", key: true },
  { x: 610, y: 60, w: 290, h: 140, label: "CT-СПАВН" },
  { x: 390, y: 345, w: 80, h: 95, label: "ОКНО" },
  { x: 480, y: 330, w: 130, h: 140, label: "ТОП-МИД" },
  { x: 480, y: 470, w: 130, h: 375, label: "МИД" },
  { x: 700, y: 480, w: 150, h: 370, label: "АППЫ" },
  { x: 660, y: 215, w: 290, h: 250, label: "ПЛЕНТ B" },
];

export const controlPoint = (from: Pt, to: Pt, bend: number): Pt => {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
  return { x: mx + (-dy / len) * bend, y: my + (dx / len) * bend };
};

export const bezierAt = (from: Pt, to: Pt, bend: number, t: number): Pt => {
  const c = controlPoint(from, to, bend);
  const u = 1 - t;
  return {
    x: u * u * from.x + 2 * u * t * c.x + t * t * to.x,
    y: u * u * from.y + 2 * u * t * c.y + t * t * to.y,
  };
};

const arcPath = (from: Pt, to: Pt, bend: number, progress: number): string => {
  const steps = 48;
  const last = Math.max(1, Math.round(steps * progress));
  let d = `M ${from.x} ${from.y}`;
  for (let i = 1; i <= last; i++) {
    const p = bezierAt(from, to, bend, (i / steps) * progress);
    d += ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d;
};

export type MapMarker = {
  at: Pt;
  color: string;
  label?: string;
  /** 0 — маркер не виден, 1 — полностью проявлен */
  appear: number;
};

type Props = {
  size: number;
  markers?: MapMarker[];
  trajectory?: {
    from: Pt;
    to: Pt;
    bend: number;
    color: string;
    /** Насколько прочерчена дуга, 0..1 */
    progress: number;
    /** Пульс в точке приземления, 0..1 */
    impact: number;
  };
  /** Затемняет подписи зон, когда важнее сама раскидка */
  dimLabels?: boolean;
};

export const MirageMap: React.FC<Props> = ({
  size,
  markers = [],
  trajectory,
  dimLabels = false,
}) => {
  const nade = trajectory
    ? bezierAt(
        trajectory.from,
        trajectory.to,
        trajectory.bend,
        trajectory.progress,
      )
    : null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1000 1000"
      style={{ display: "block", overflow: "visible" }}
    >
      <defs>
        <linearGradient id="mapBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#101a29" />
          <stop offset="100%" stopColor="#0a1119" />
        </linearGradient>
        <pattern
          id="grid"
          width="50"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 50 0 L 0 0 0 50"
            fill="none"
            stroke={COLORS.line}
            strokeWidth="1"
            opacity="0.35"
          />
        </pattern>
      </defs>

      <rect width="1000" height="1000" rx="18" fill="url(#mapBg)" />
      <rect width="1000" height="1000" rx="18" fill="url(#grid)" />
      <rect
        width="1000"
        height="1000"
        rx="18"
        fill="none"
        stroke={COLORS.line}
        strokeWidth="2"
      />

      {ZONES.map((z) => (
        <g key={z.label}>
          <rect
            x={z.x}
            y={z.y}
            width={z.w}
            height={z.h}
            rx="10"
            fill={z.key ? "#1b2740" : "#141d2c"}
            stroke={z.key ? "#2e4463" : COLORS.line}
            strokeWidth="2"
          />
          <text
            x={z.x + z.w / 2}
            y={z.y + z.h / 2 + 6}
            textAnchor="middle"
            fontFamily={MONO}
            fontSize={z.w < 100 ? 15 : 19}
            letterSpacing="1.5"
            fill={z.key ? COLORS.muted : COLORS.dim}
            opacity={dimLabels ? 0.45 : 1}
          >
            {z.label}
          </text>
        </g>
      ))}

      {/* Стороны карты */}
      <text
        x={950}
        y={990}
        textAnchor="end"
        fontFamily={MONO}
        fontSize="18"
        fill={COLORS.dim}
        letterSpacing="3"
      >
        MIRAGE
      </text>

      {trajectory ? (
        <>
          {/* Призрачная дуга — весь маршрут целиком */}
          <path
            d={arcPath(trajectory.from, trajectory.to, trajectory.bend, 1)}
            fill="none"
            stroke={trajectory.color}
            strokeWidth="3"
            strokeDasharray="8 12"
            opacity={0.22}
          />
          <path
            d={arcPath(
              trajectory.from,
              trajectory.to,
              trajectory.bend,
              Math.max(0.001, trajectory.progress),
            )}
            fill="none"
            stroke={trajectory.color}
            strokeWidth="5"
            strokeLinecap="round"
            opacity={0.95}
          />
          {/* Точка броска */}
          <circle
            cx={trajectory.from.x}
            cy={trajectory.from.y}
            r="13"
            fill={COLORS.bg}
            stroke={COLORS.orange}
            strokeWidth="5"
          />
          {/* Точка прилёта */}
          <circle
            cx={trajectory.to.x}
            cy={trajectory.to.y}
            r={16 + trajectory.impact * 46}
            fill={trajectory.color}
            opacity={0.28 * (1 - trajectory.impact)}
          />
          <circle
            cx={trajectory.to.x}
            cy={trajectory.to.y}
            r="14"
            fill="none"
            stroke={trajectory.color}
            strokeWidth="4"
            strokeDasharray="5 6"
            opacity={0.85}
          />
          {nade && trajectory.progress > 0 && trajectory.progress < 1 ? (
            <circle
              cx={nade.x}
              cy={nade.y}
              r="10"
              fill={trajectory.color}
              stroke={COLORS.bg}
              strokeWidth="3"
            />
          ) : null}
        </>
      ) : null}

      {markers.map((m, i) => (
        <g key={i} opacity={m.appear}>
          <circle
            cx={m.at.x}
            cy={m.at.y}
            r={14 + (1 - m.appear) * 26}
            fill="none"
            stroke={m.color}
            strokeWidth="3"
            opacity={0.6}
          />
          <circle cx={m.at.x} cy={m.at.y} r="9" fill={m.color} />
          {m.label ? (
            <text
              x={m.at.x + 22}
              y={m.at.y + 6}
              fontFamily={FONT}
              fontSize="22"
              fontWeight={600}
              fill={COLORS.text}
            >
              {m.label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
};
