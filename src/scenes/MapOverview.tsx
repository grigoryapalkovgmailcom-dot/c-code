import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MirageMap, type MapMarker } from "../components/MirageMap";
import { LINEUPS, NADE_COLOR } from "../data/lineups";
import { COLORS, FONT, MONO } from "../theme";

export const MapOverview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 26 });
  const out = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const markers: MapMarker[] = LINEUPS.map((l, i) => ({
    at: l.to,
    color: NADE_COLOR[l.kind],
    appear: interpolate(frame, [30 + i * 14, 48 + i * 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  }));

  return (
    <AbsoluteFill
      style={{
        opacity: out,
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 80,
      }}
    >
      <div
        style={{
          transform: `scale(${0.9 + enter * 0.1})`,
          opacity: enter,
        }}
      >
        <MirageMap size={820} markers={markers} />
      </div>

      <div style={{ width: 780 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 22,
            letterSpacing: 6,
            color: COLORS.orange,
          }}
        >
          ПЛАН ВЫХОДА
        </div>
        <h2
          style={{
            fontSize: 62,
            fontWeight: 800,
            margin: "14px 0 10px",
            color: COLORS.text,
            lineHeight: 1.05,
          }}
        >
          Пять гранат,
          <br />
          один выход на A
        </h2>
        <p
          style={{
            fontSize: 27,
            lineHeight: 1.5,
            color: COLORS.muted,
            margin: "0 0 34px",
          }}
        >
          Всё кидается с рампы и дворца за 5–6 секунд. Сначала три смока,
          следом молотов и флешка — и защита остаётся без единой рабочей линии.
        </p>

        {LINEUPS.map((l, i) => {
          const a = interpolate(frame, [30 + i * 14, 48 + i * 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={l.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "13px 20px",
                marginBottom: 10,
                background: COLORS.panel,
                border: `1px solid ${COLORS.line}`,
                borderRadius: 12,
                opacity: a,
                transform: `translateX(${(1 - a) * 34}px)`,
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  background: NADE_COLOR[l.kind],
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 19,
                  color: COLORS.dim,
                  width: 34,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span style={{ fontSize: 27, fontWeight: 600, color: COLORS.text }}>
                {l.title}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
