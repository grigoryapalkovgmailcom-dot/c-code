import { Easing, interpolate } from "remotion";
import type { TransitionName } from "./config";

export type TransitionState = {
  /** Стиль въезжающего шота. */
  style: React.CSSProperties;
  /** Дополнительный слой поверх стыка. */
  overlay: "none" | "flash" | "glitch";
};

const out = (p: number) =>
  interpolate(p, [0, 1], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/**
 * Как въезжает шот. `p` — прогресс перехода от 0 до 1;
 * при p >= 1 шот стоит на месте и стили не применяются.
 */
export const transition = (
  name: TransitionName,
  p: number,
): TransitionState => {
  if (p >= 1) {
    return { style: {}, overlay: "none" };
  }

  const e = out(p);

  switch (name) {
    case "flash":
      // сам стык резкий, работает вспышка поверх
      return { style: {}, overlay: "flash" };

    case "whipLeft":
      return {
        style: {
          transform: `translateX(${(1 - e) * 100}%)`,
          filter: `blur(${(1 - e) * 14}px)`,
        },
        overlay: "none",
      };

    case "whipRight":
      return {
        style: {
          transform: `translateX(${-(1 - e) * 100}%)`,
          filter: `blur(${(1 - e) * 14}px)`,
        },
        overlay: "none",
      };

    case "slideUp":
      return {
        style: { transform: `translateY(${(1 - e) * 100}%)` },
        overlay: "none",
      };

    case "zoomBlur":
      return {
        style: {
          transform: `scale(${1 + (1 - e) * 1.6})`,
          filter: `blur(${(1 - e) * 12}px)`,
          opacity: Math.min(1, p * 4),
        },
        overlay: "none",
      };

    case "spin":
      return {
        style: {
          transform: `rotate(${(1 - e) * 24}deg) scale(${1 + (1 - e) * 0.8})`,
          filter: `blur(${(1 - e) * 12}px)`,
        },
        overlay: "none",
      };

    case "glitch":
      return {
        // короткий горизонтальный рывок в момент стыка
        style: {
          transform: `translateX(${Math.sin(p * Math.PI * 6) * (1 - e) * 3}%)`,
        },
        overlay: "glitch",
      };

    case "fade":
      return { style: { opacity: e }, overlay: "none" };

    case "cut":
    default:
      return { style: {}, overlay: "none" };
  }
};
