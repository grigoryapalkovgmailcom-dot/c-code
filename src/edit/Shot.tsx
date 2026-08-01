import { fitText } from "@remotion/layout-utils";
import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { beatPhase } from "./beats";
import type { Shot as ShotConfig } from "./config";
import { camera } from "./effects";
import { fontFamily } from "./font";
import { Flash, Glitch } from "./Overlays";
import { transition } from "./transitions";

const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;

/**
 * Заглушка вместо ассета: проект должен запускаться сразу после клона,
 * ещё до того, как в `public/shots/` что-то положили.
 */
const Placeholder: React.FC<{ index: number; label: string }> = ({
  index,
  label,
}) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(${140 + index * 24}deg, #b3060f 0%, #f04b12 55%, #ffc300 100%)`,
      alignItems: "center",
      justifyContent: "center",
      color: "white",
      padding: 90,
      // сдвинуто вверх, чтобы не перекрываться с подписью в нижней трети
      paddingBottom: 620,
      textAlign: "center",
      fontFamily: "system-ui, sans-serif",
    }}
  >
    <div style={{ fontSize: 260, fontWeight: 900, lineHeight: 1 }}>
      {String(index + 1).padStart(2, "0")}
    </div>
    <div style={{ fontSize: 56, fontWeight: 700, marginTop: 30 }}>{label}</div>
    <div style={{ fontSize: 30, opacity: 0.75, marginTop: 40 }}>
      положи файл в public/shots/ и укажи его в src/edit/config.ts
    </div>
  </AbsoluteFill>
);

const Media: React.FC<{ shot: ShotConfig; index: number }> = ({
  shot,
  index,
}) => {
  if (!shot.src) {
    return <Placeholder index={index} label={shot.label} />;
  }

  const src = staticFile(shot.src);
  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };

  if (VIDEO_EXT.test(shot.src)) {
    return <OffthreadVideo src={src} style={style} muted />;
  }

  return <Img src={src} style={style} />;
};

const MAX_CAPTION_SIZE = 190;

/** Текст поверх кадра: выскакивает пружиной и подрагивает на бит. */
const Caption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 11, mass: 0.6 } });
  const punch = Math.pow(1 - beatPhase(frame), 6) * 0.05;

  // подгоняем кегль под самую длинную строку, чтобы текст не уезжал за кадр
  const fontSize = Math.min(
    MAX_CAPTION_SIZE,
    ...text.split("\n").map(
      (line) =>
        fitText({
          text: line,
          withinWidth: width * 0.86,
          fontFamily,
          fontWeight: 700,
          textTransform: "uppercase",
        }).fontSize,
    ),
  );

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        // нижняя треть — там подпись не спорит с самим кадром
        justifyContent: "flex-end",
        paddingBottom: 420,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `scale(${pop + punch}) rotate(-3deg)`,
          fontFamily,
          fontSize,
          fontWeight: 700,
          lineHeight: 0.95,
          textAlign: "center",
          color: "#fff",
          textTransform: "uppercase",
          whiteSpace: "pre-line",
          WebkitTextStroke: "12px #0b0b0b",
          paintOrder: "stroke fill",
          textShadow: "0 18px 40px rgba(0,0,0,0.55)",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

export const Shot: React.FC<{
  shot: ShotConfig;
  index: number;
  /** Длина шота в кадрах до следующего стыка. */
  duration: number;
  /** Длина въезда в кадрах. */
  transitionDuration: number;
  /** Абсолютный кадр стыка — нужен, чтобы фаза бита была общей для всех шотов. */
  absoluteFrom: number;
}> = ({ shot, index, duration, transitionDuration, absoluteFrom }) => {
  const local = useCurrentFrame();
  const phase = beatPhase(local + absoluteFrom);

  const p =
    transitionDuration <= 0 ? 1 : Math.min(1, local / transitionDuration);
  const { style: enter, overlay } = transition(shot.enter, p);

  const content = (
    <AbsoluteFill
      style={{
        transform: camera(shot.effect, { local, duration, phase }),
      }}
    >
      <Media shot={shot} index={index} />
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden", ...enter }}>
      {overlay === "glitch" ? (
        <Glitch progress={p}>{content}</Glitch>
      ) : (
        content
      )}
      {shot.text ? <Caption text={shot.text} /> : null}
      {overlay === "flash" ? <Flash progress={p} /> : null}
    </AbsoluteFill>
  );
};
