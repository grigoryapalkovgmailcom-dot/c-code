import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { beatPhase, layoutShots, transitionFrames } from "./beats";
import {
  AUDIO,
  AUDIO_START_SEC,
  FPS,
  SHOTS,
  SHOW_BEAT_GRID,
} from "./config";
import { bassPump } from "./effects";
import {
  BeatGrid,
  GlitchFilters,
  Grain,
  SpeedLines,
  Vignette,
} from "./Overlays";
import { Shot } from "./Shot";

export const Edit: React.FC = () => {
  const frame = useCurrentFrame();
  const slots = layoutShots();
  const t = transitionFrames();
  const phase = beatPhase(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <GlitchFilters />

      {AUDIO ? (
        <Audio
          src={staticFile(AUDIO)}
          trimBefore={Math.round(AUDIO_START_SEC * FPS)}
        />
      ) : null}

      {/* общий пульс под бас — поверх собственного движения шотов */}
      <AbsoluteFill style={{ transform: `scale(${bassPump(phase)})` }}>
        {SHOTS.map((shot, i) => {
          const slot = slots[i];
          const duration = slot.to - slot.from;

          return (
            <Sequence
              key={i}
              name={`${String(i + 1).padStart(2, "0")} · ${shot.label}`}
              from={slot.from}
              // хвост держит шот под следующим, пока тот въезжает
              durationInFrames={duration + slot.tail}
              layout="none"
            >
              <Shot
                shot={shot}
                index={i}
                duration={duration}
                transitionDuration={t}
                absoluteFrom={slot.from}
              />
            </Sequence>
          );
        })}
      </AbsoluteFill>

      <SpeedLines />
      <Vignette />
      <Grain />
      {SHOW_BEAT_GRID ? <BeatGrid /> : null}
    </AbsoluteFill>
  );
};
