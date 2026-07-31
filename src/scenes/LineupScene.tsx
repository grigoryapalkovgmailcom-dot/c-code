import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MirageMap } from "../components/MirageMap";
import { AimView } from "../components/AimView";
import { NADE_COLOR, NADE_LABEL, type Lineup } from "../data/lineups";
import { COLORS, FONT, MONO } from "../theme";

const InfoRow: React.FC<{
  label: string;
  value: string;
  appear: number;
  accent?: string;
}> = ({ label, value, appear, accent }) => (
  <div
    style={{
      display: "flex",
      gap: 22,
      alignItems: "baseline",
      padding: "16px 22px",
      background: COLORS.panel,
      border: `1px solid ${COLORS.line}`,
      borderLeft: `4px solid ${accent ?? COLORS.line}`,
      borderRadius: 12,
      marginBottom: 12,
      opacity: appear,
      transform: `translateX(${(1 - appear) * 40}px)`,
    }}
  >
    <span
      style={{
        fontFamily: MONO,
        fontSize: 17,
        letterSpacing: 2,
        color: COLORS.dim,
        width: 150,
        flexShrink: 0,
        textTransform: "uppercase",
      }}
    >
      {label}
    </span>
    <span style={{ fontSize: 28, color: COLORS.text, lineHeight: 1.35 }}>
      {value}
    </span>
  </div>
);

export const LineupScene: React.FC<{ lineup: Lineup; index: number }> = ({
  lineup,
  index,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const color = NADE_COLOR[lineup.kind];

  const enter = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 26,
  });
  const out = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const rowAppear = (i: number) =>
    interpolate(frame, [18 + i * 10, 40 + i * 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // Полёт гранаты
  const progress = interpolate(frame, [80, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.35, 0, 0.2, 1),
  });
  const impact = interpolate(frame, [165, 200], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const landed = frame >= 168;
  const landedSpring = spring({
    frame: frame - 168,
    fps,
    config: { damping: 14, mass: 0.6 },
    durationInFrames: 24,
  });

  const aimPulse = (frame % 45) / 45;

  return (
    <AbsoluteFill
      style={{
        opacity: out,
        fontFamily: FONT,
        flexDirection: "row",
        alignItems: "center",
        padding: "0 90px",
        gap: 70,
      }}
    >
      {/* Схема */}
      <div
        style={{
          flexShrink: 0,
          opacity: enter,
          transform: `scale(${0.94 + enter * 0.06})`,
        }}
      >
        <MirageMap
          size={780}
          dimLabels
          trajectory={{
            from: lineup.from,
            to: lineup.to,
            bend: lineup.bend,
            color,
            progress,
            impact,
          }}
        />
      </div>

      {/* Разбор */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            opacity: enter,
            transform: `translateY(${(1 - enter) * -24}px)`,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 20,
              letterSpacing: 3,
              color: COLORS.bg,
              background: color,
              borderRadius: 6,
              padding: "6px 14px",
              fontWeight: 700,
            }}
          >
            {NADE_LABEL[lineup.kind]}
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 20,
              letterSpacing: 3,
              color: COLORS.dim,
            }}
          >
            {String(index + 1).padStart(2, "0")} / 05
          </span>
        </div>

        <h2
          style={{
            fontSize: 76,
            fontWeight: 800,
            margin: "16px 0 6px",
            color: COLORS.text,
            letterSpacing: -1.5,
            opacity: enter,
            transform: `translateY(${(1 - enter) * 24}px)`,
          }}
        >
          {lineup.title}
        </h2>
        <div
          style={{
            fontSize: 30,
            color: COLORS.muted,
            marginBottom: 34,
            opacity: enter,
          }}
        >
          {lineup.purpose}
        </div>

        <div style={{ display: "flex", gap: 26, alignItems: "flex-start" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <InfoRow label="Позиция" value={lineup.stand} appear={rowAppear(0)} />
            <InfoRow label="Ориентир" value={lineup.aim} appear={rowAppear(1)} />
            <InfoRow
              label="Бросок"
              value={lineup.throwType}
              appear={rowAppear(2)}
              accent={color}
            />
          </div>

          <div style={{ opacity: rowAppear(1), flexShrink: 0 }}>
            <AimView
              width={330}
              height={210}
              crosshair={lineup.crosshair}
              skyline={lineup.skyline}
              color={color}
              pulse={aimPulse}
              appear={1}
            />
          </div>
        </div>

        <div
          style={{
            marginTop: 26,
            display: "flex",
            gap: 16,
            alignItems: "center",
            opacity: rowAppear(3),
          }}
        >
          <span
            style={{
              fontSize: 26,
              color: COLORS.muted,
              lineHeight: 1.45,
              borderLeft: `3px solid ${COLORS.orange}`,
              paddingLeft: 18,
            }}
          >
            {lineup.tip}
          </span>
        </div>

        {landed ? (
          <div
            style={{
              marginTop: 30,
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              borderRadius: 999,
              background: "rgba(61,220,151,0.12)",
              border: `1px solid ${COLORS.green}`,
              transform: `scale(${0.8 + landedSpring * 0.2})`,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: COLORS.green,
              }}
            />
            <span
              style={{
                fontFamily: MONO,
                fontSize: 21,
                letterSpacing: 2,
                color: COLORS.green,
                fontWeight: 700,
              }}
            >
              ГРАНАТА НА МЕСТЕ
            </span>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
