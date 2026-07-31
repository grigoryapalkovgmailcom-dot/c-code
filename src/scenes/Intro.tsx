import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT, MONO } from "../theme";

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const rise = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 30 });
  const sub = spring({
    frame: frame - 14,
    fps,
    config: { damping: 200 },
    durationInFrames: 30,
  });
  const barW = interpolate(frame, [8, 40], [0, 520], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const out = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: out,
        fontFamily: FONT,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 26,
            letterSpacing: 10,
            color: COLORS.orange,
            opacity: rise,
            transform: `translateY(${(1 - rise) * 30}px)`,
          }}
        >
          COUNTER-STRIKE 2
        </div>

        <div
          style={{
            height: 3,
            width: barW,
            background: `linear-gradient(90deg, transparent, ${COLORS.orange}, transparent)`,
            margin: "26px auto",
          }}
        />

        <h1
          style={{
            margin: 0,
            fontSize: 132,
            fontWeight: 800,
            letterSpacing: -3,
            color: COLORS.text,
            opacity: rise,
            transform: `translateY(${(1 - rise) * 46}px)`,
          }}
        >
          РАСКИДКИ
        </h1>

        <div
          style={{
            marginTop: 18,
            fontSize: 40,
            fontWeight: 500,
            color: COLORS.muted,
            opacity: sub,
            transform: `translateY(${(1 - sub) * 26}px)`,
          }}
        >
          Mirage · выход на плент A
        </div>

        <div
          style={{
            marginTop: 46,
            display: "inline-flex",
            gap: 14,
            opacity: sub,
          }}
        >
          {["3 смока", "1 молотов", "1 флешка"].map((t) => (
            <span
              key={t}
              style={{
                fontFamily: MONO,
                fontSize: 22,
                color: COLORS.muted,
                border: `1px solid ${COLORS.line}`,
                borderRadius: 999,
                padding: "10px 22px",
                background: COLORS.panel,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
