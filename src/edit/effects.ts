import { noise2D } from "@remotion/noise";
import { Easing, interpolate } from "remotion";
import type { EffectName } from "./config";

type CameraArgs = {
  /** Кадр внутри шота, от 0. */
  local: number;
  /** Длина шота в кадрах (без хвоста под переход). */
  duration: number;
  /** Фаза бита: 0 на удар, 1 к следующему. */
  phase: number;
};

/**
 * Движение камеры внутри шота. Возвращает готовый CSS-transform:
 * статичная картинка «оживает», а на каждый удар добавляется толчок.
 */
export const camera = (effect: EffectName, args: CameraArgs): string => {
  const { local, duration, phase } = args;
  const p = duration <= 0 ? 0 : Math.min(1, Math.max(0, local / duration));
  // толчок под бит: резкий скачок на удар, быстрый спад
  const punch = Math.pow(1 - phase, 4);

  const ease = (from: number, to: number) =>
    interpolate(p, [0, 1], [from, to], {
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  switch (effect) {
    case "punchIn":
      return `scale(${ease(1.04, 1.24)})`;

    case "punchOut":
      return `scale(${ease(1.3, 1.04)})`;

    case "panLeft":
      return `scale(1.22) translateX(${ease(4, -4)}%)`;

    case "panRight":
      return `scale(1.22) translateX(${ease(-4, 4)}%)`;

    case "tilt":
      return `scale(1.2) rotate(${ease(-2.5, 2.5)}deg)`;

    case "shake": {
      // два независимых канала шума, чтобы тряска не выглядела маятником
      const x = noise2D("shake-x", local / 5, 0) * 26;
      const y = noise2D("shake-y", local / 5, 0) * 26;
      const r = noise2D("shake-r", local / 9, 0) * 1.6;
      return `scale(1.24) translate(${x}px, ${y}px) rotate(${r}deg)`;
    }

    case "beatPunch":
      return `scale(${1.06 + punch * 0.14})`;

    case "still":
    default:
      return `scale(${1.02 + punch * 0.02})`;
  }
};

/**
 * Общий «пульс» всего кадра под бас — лёгкий, поверх движения шота.
 * Отдельным слоем, чтобы не спорить с transform самой картинки.
 */
export const bassPump = (phase: number) => 1 + Math.pow(1 - phase, 6) * 0.018;
