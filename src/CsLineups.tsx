import React from "react";
import { AbsoluteFill, Series, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "./components/Backdrop";
import { Intro } from "./scenes/Intro";
import { MapOverview } from "./scenes/MapOverview";
import { LineupScene } from "./scenes/LineupScene";
import { Outro } from "./scenes/Outro";
import { LINEUPS } from "./data/lineups";
import { COLORS, MONO } from "./theme";

export const INTRO_FRAMES = 120;
export const OVERVIEW_FRAMES = 150;
export const LINEUP_FRAMES = 240;
export const OUTRO_FRAMES = 180;

export const TOTAL_FRAMES =
  INTRO_FRAMES +
  OVERVIEW_FRAMES +
  LINEUPS.length * LINEUP_FRAMES +
  OUTRO_FRAMES;

const Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = Math.min(1, frame / (durationInFrames - 1));

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 42,
          left: 60,
          fontFamily: MONO,
          fontSize: 19,
          letterSpacing: 4,
          color: COLORS.dim,
        }}
      >
        CS2 · MIRAGE
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 5,
          background: "rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            width: `${pct * 100}%`,
            height: "100%",
            background: COLORS.orange,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const CsLineups: React.FC = () => {
  return (
    <AbsoluteFill>
      <Backdrop />
      <Series>
        <Series.Sequence durationInFrames={INTRO_FRAMES}>
          <Intro />
        </Series.Sequence>
        <Series.Sequence durationInFrames={OVERVIEW_FRAMES}>
          <MapOverview />
        </Series.Sequence>
        {LINEUPS.map((lineup, i) => (
          <Series.Sequence key={lineup.id} durationInFrames={LINEUP_FRAMES}>
            <LineupScene lineup={lineup} index={i} />
          </Series.Sequence>
        ))}
        <Series.Sequence durationInFrames={OUTRO_FRAMES}>
          <Outro />
        </Series.Sequence>
      </Series>
      <Overlay />
    </AbsoluteFill>
  );
};
