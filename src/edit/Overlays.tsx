import { noise2D } from "@remotion/noise";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { beatPhase, framesPerBeat } from "./beats";

/** Белая вспышка на стыке — гаснет за время перехода. */
export const Flash: React.FC<{ progress: number }> = ({ progress }) => (
  <AbsoluteFill
    style={{
      backgroundColor: "white",
      opacity: Math.pow(1 - progress, 2) * 0.85,
      pointerEvents: "none",
    }}
  />
);

/**
 * RGB-развал: тот же кадр дважды со сдвигом по красному и голубому.
 * Дёшево и выглядит как классический глитч из тиктоковских эдитов.
 */
export const Glitch: React.FC<{
  progress: number;
  children: React.ReactNode;
}> = ({ progress, children }) => {
  const amount = (1 - progress) * 26;
  const jitter = noise2D("glitch", progress * 30, 0) * amount;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translateX(${-amount}px)`,
          filter: "url(#kill-green-blue)",
          mixBlendMode: "screen",
          opacity: 0.9,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translateX(${amount}px) translateY(${jitter}px)`,
          filter: "url(#kill-red)",
          mixBlendMode: "screen",
          opacity: 0.9,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - (1 - progress) * 0.55 }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** SVG-фильтры для RGB-развала. Монтируются один раз в корне композиции. */
export const GlitchFilters: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="kill-green-blue">
        <feColorMatrix
          type="matrix"
          values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
        />
      </filter>
      <filter id="kill-red">
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
        />
      </filter>
    </defs>
  </svg>
);

/** Виньетка — прижимает края, чтобы центр читался ярче. */
export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)",
      pointerEvents: "none",
    }}
  />
);

/** Лёгкое зерно поверх всего — убирает «стерильность» рендера. */
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        opacity: 0.07,
        pointerEvents: "none",
        mixBlendMode: "overlay",
      }}
    >
      <svg width="100%" height="100%">
        <filter id="film-grain">
          {/* seed от кадра — зерно «шевелится», но остаётся детерминированным */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves={3}
            seed={frame % 10}
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#film-grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Скоростные линии по краям — включаются на удар. */
export const SpeedLines: React.FC = () => {
  const frame = useCurrentFrame();
  const phase = beatPhase(frame);
  const opacity = Math.pow(1 - phase, 5) * 0.5;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.5) 0 2px, rgba(255,255,255,0) 2px 38px)",
          maskImage:
            "radial-gradient(ellipse at center, transparent 30%, black 85%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, transparent 30%, black 85%)",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Отладочная сетка битов: полоса мигает ровно на удар.
 * Включается флагом SHOW_BEAT_GRID — нужна, когда подгоняешь BPM под трек.
 */
export const BeatGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const phase = beatPhase(frame);
  const fpb = framesPerBeat();

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 24,
          backgroundColor: "#00ff88",
          opacity: interpolate(phase, [0, 0.25], [1, 0], {
            extrapolateRight: "clamp",
          }),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 24,
          bottom: 40,
          color: "#00ff88",
          fontFamily: "monospace",
          fontSize: 32,
        }}
      >
        beat {Math.floor(frame / fpb)} · frame {frame}
      </div>
    </AbsoluteFill>
  );
};
