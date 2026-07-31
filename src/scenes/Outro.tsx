import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LINEUPS, NADE_COLOR } from "../data/lineups";
import { COLORS, FONT, MONO } from "../theme";

const ORDER = [
  "Смоки CT → Jungle → Stairs",
  "Молотов в коннектор одновременно",
  "Флешка над дворцом — и выход",
];

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 28,
  });
  const out = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        opacity: out,
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 1400 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 22,
            letterSpacing: 8,
            color: COLORS.orange,
            opacity: enter,
          }}
        >
          ПОРЯДОК БРОСКОВ
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 20,
            margin: "44px 0 54px",
          }}
        >
          {LINEUPS.map((l, i) => {
            const a = interpolate(frame, [10 + i * 8, 30 + i * 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={l.id}
                style={{
                  width: 230,
                  padding: "24px 18px",
                  borderRadius: 14,
                  background: COLORS.panel,
                  border: `1px solid ${COLORS.line}`,
                  borderTop: `4px solid ${NADE_COLOR[l.kind]}`,
                  opacity: a,
                  transform: `translateY(${(1 - a) * 28}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 34,
                    color: NADE_COLOR[l.kind],
                    fontWeight: 700,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    color: COLORS.text,
                    marginTop: 10,
                    fontWeight: 600,
                    lineHeight: 1.3,
                  }}
                >
                  {l.title}
                </div>
              </div>
            );
          })}
        </div>

        {ORDER.map((t, i) => {
          const a = interpolate(frame, [55 + i * 12, 78 + i * 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={t}
              style={{
                fontSize: 32,
                color: COLORS.muted,
                marginBottom: 14,
                opacity: a,
              }}
            >
              {t}
            </div>
          );
        })}

        <h2
          style={{
            fontSize: 58,
            fontWeight: 800,
            color: COLORS.text,
            marginTop: 52,
            opacity: interpolate(frame, [95, 120], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Отработай на пустом сервере — и в бой
        </h2>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 22,
            letterSpacing: 4,
            color: COLORS.dim,
            marginTop: 18,
            opacity: interpolate(frame, [105, 130], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          sv_cheats 1 · sv_grenade_trajectory_prac_pipreview 1
        </div>
      </div>
    </AbsoluteFill>
  );
};
