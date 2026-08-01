import { BEAT_OFFSET_SEC, BPM, FPS, SHOTS, TRANSITION_BEATS } from "./config";

/** Длина одного бита в кадрах. */
export const framesPerBeat = () => (60 / BPM) * FPS;

/** Кадр, на который приходится N-й удар. */
export const beatToFrame = (beat: number) =>
  Math.round(beat * framesPerBeat() + BEAT_OFFSET_SEC * FPS);

/** Длительность перехода в кадрах — минимум 2 кадра, иначе стык не читается. */
export const transitionFrames = () =>
  Math.max(2, Math.round(TRANSITION_BEATS * framesPerBeat()));

export type Slot = {
  index: number;
  /** Кадр стыка: момент, когда шот встаёт на бит. */
  from: number;
  /** Кадр следующего стыка. */
  to: number;
  /** Сколько кадров шот остаётся отрисован под следующим (время перехода). */
  tail: number;
  startBeat: number;
};

/**
 * Раскладывает шоты по сетке битов.
 *
 * Каждый шот живёт от своего стыка до следующего плюс `tail` — эти лишние
 * кадры он виден снизу, пока следующий шот въезжает поверх него. Благодаря
 * этому сам стык (момент смены картинки) всегда попадает точно на удар.
 */
export const layoutShots = (): Slot[] => {
  const t = transitionFrames();
  let beat = 0;

  return SHOTS.map((shot, index) => {
    const startBeat = beat;
    beat += shot.beats;

    return {
      index,
      startBeat,
      from: beatToFrame(startBeat),
      to: beatToFrame(beat),
      // хвост нужен под переход следующего шота
      tail: index === SHOTS.length - 1 ? 0 : t,
    };
  });
};

/** Общая длина ролика в кадрах. */
export const totalFrames = () => {
  const slots = layoutShots();
  const last = slots[slots.length - 1];
  return last ? last.to : FPS;
};

/**
 * Прогресс внутри текущего бита: 0 в момент удара, 1 к следующему.
 * Используется для «пульса» под бит.
 */
export const beatPhase = (frame: number) => {
  const fpb = framesPerBeat();
  const raw = (frame - BEAT_OFFSET_SEC * FPS) / fpb;
  return raw - Math.floor(raw);
};

/** Номер текущего бита (может быть отрицательным до первого удара). */
export const beatIndex = (frame: number) =>
  Math.floor((frame - BEAT_OFFSET_SEC * FPS) / framesPerBeat());
