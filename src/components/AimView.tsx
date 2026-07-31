import React from "react";
import { COLORS, MONO } from "../theme";
import type { Pt } from "../data/lineups";

type Props = {
  width: number;
  height: number;
  /** Позиция прицела внутри кадра, 0..1 */
  crosshair: Pt;
  /** Профиль крыш-ориентиров, значения 0..1 — доля высоты кадра */
  skyline: number[];
  color: string;
  /** Пульсация прицела, 0..1 */
  pulse: number;
  /** Проявление кадра, 0..1 */
  appear: number;
};

export const AimView: React.FC<Props> = ({
  width,
  height,
  crosshair,
  skyline,
  color,
  pulse,
  appear,
}) => {
  const cx = crosshair.x * width;
  const cy = crosshair.y * height;
  const step = width / (skyline.length - 1);

  // Ломаная крыш: каждая точка — высота силуэта в доле кадра
  const roof = skyline
    .map((v, i) => `${(i * step).toFixed(1)},${(height * v).toFixed(1)}`)
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: "block", borderRadius: 14, opacity: appear }}
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b2a3d" />
          <stop offset="100%" stopColor="#33404a" />
        </linearGradient>
        <clipPath id="frameClip">
          <rect width={width} height={height} rx="14" />
        </clipPath>
      </defs>

      <g clipPath="url(#frameClip)">
        <rect width={width} height={height} fill="url(#sky)" />

        {/* Дальний план */}
        <polygon
          points={`0,${height} ${roof} ${width},${height}`}
          fill="#2a2f38"
          opacity="0.75"
          transform={`translate(0, ${height * 0.06})`}
        />
        {/* Ближний ориентир */}
        <polygon
          points={`0,${height} ${roof} ${width},${height}`}
          fill="#1a1f28"
        />

        {/* Стена с текстурными полосами — чтобы ориентир читался */}
        {skyline.map((v, i) => (
          <line
            key={i}
            x1={i * step}
            y1={height * v}
            x2={i * step}
            y2={height}
            stroke="#0f141b"
            strokeWidth="2"
            opacity="0.6"
          />
        ))}

        {/* Подсветка точки прицеливания */}
        <circle
          cx={cx}
          cy={cy}
          r={18 + pulse * 22}
          fill={color}
          opacity={0.22 * (1 - pulse)}
        />

        {/* Прицел */}
        <g stroke={COLORS.green} strokeWidth="3" strokeLinecap="round">
          <line x1={cx - 22} y1={cy} x2={cx - 8} y2={cy} />
          <line x1={cx + 8} y1={cy} x2={cx + 22} y2={cy} />
          <line x1={cx} y1={cy - 22} x2={cx} y2={cy - 8} />
          <line x1={cx} y1={cy + 8} x2={cx} y2={cy + 22} />
        </g>
        <circle cx={cx} cy={cy} r="2.5" fill={COLORS.green} />

        {/* Рамка кадра */}
        <rect
          width={width}
          height={height}
          rx="14"
          fill="none"
          stroke={COLORS.line}
          strokeWidth="2"
        />
        <text
          x="16"
          y="26"
          fontFamily={MONO}
          fontSize="15"
          fill={COLORS.muted}
          letterSpacing="2"
        >
          ТОЧКА ПРИЦЕЛИВАНИЯ
        </text>
      </g>
    </svg>
  );
};
