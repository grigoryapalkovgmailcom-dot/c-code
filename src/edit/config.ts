/**
 * Единственный файл, который нужно править под свой ролик.
 *
 * Всё остальное (переходы, эффекты, тайминги) считается от сетки битов,
 * поэтому достаточно поменять BPM и список шотов.
 */

export type TransitionName =
  | "cut" // резкий стык, без анимации
  | "flash" // стык + вспышка
  | "whipLeft" // хлыст справа налево + смаз
  | "whipRight"
  | "slideUp" // выезд снизу
  | "zoomBlur" // влёт из увеличения со смазом
  | "spin" // влёт с прокруткой
  | "glitch" // RGB-развал
  | "fade";

export type EffectName =
  | "punchIn" // медленный наезд
  | "punchOut" // медленный отъезд
  | "panLeft" // проезд влево
  | "panRight"
  | "shake" // тряска камеры
  | "beatPunch" // толчок масштаба на каждый бит
  | "tilt" // лёгкий крен
  | "still"; // без движения

export type Shot = {
  /**
   * Путь к файлу внутри `public/`, например "shots/01.png" или "shots/01.mp4".
   * `null` — рисуется заглушка, чтобы проект запускался без ассетов.
   */
  src: string | null;
  /** Подпись на заглушке — что тут должно быть. */
  label: string;
  /** Длина шота в битах. 1 бит при 128 BPM ≈ 0.47 c. */
  beats: number;
  /** Переход, которым этот шот въезжает. */
  enter: TransitionName;
  /** Движение внутри шота. */
  effect: EffectName;
  /** Необязательный текст поверх кадра. */
  text?: string;
};

/** Формат TikTok: вертикаль 1080×1920. */
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** 60 fps — резкие стыки и тряска читаются заметно лучше, чем на 30. */
export const FPS = 60;

/**
 * Темп трека. Это главная ручка: от неё зависят все стыки.
 * Определить можно на глаз в Studio — включи `showBeatGrid` и подгони,
 * пока метки не совпадут с ударами.
 */
export const BPM = 128;

/**
 * Сдвиг первого удара в секундах — если трек начинается не с бита.
 * Может быть отрицательным.
 */
export const BEAT_OFFSET_SEC = 0;

/**
 * Аудиодорожка из `public/`. Положи свой файл и впиши сюда путь,
 * например "audio/track.mp3". `null` — рендер идёт без звука.
 */
export const AUDIO: string | null = null;

/** С какой секунды трека начинать. */
export const AUDIO_START_SEC = 0;

/** Длительность перехода в долях бита (0.25 = четверть бита). */
export const TRANSITION_BEATS = 0.25;

/** Подсветка сетки битов в превью — удобно, когда подгоняешь BPM. */
export const SHOW_BEAT_GRID = false;

/**
 * Раскадровка. Порядок = порядок в ролике.
 * Меняй `beats`, `enter` и `effect` — тайминг пересчитается сам.
 */
export const SHOTS: Shot[] = [
  {
    src: null,
    label: "Молния Маккуин — общий план",
    beats: 4,
    enter: "fade",
    effect: "punchIn",
    text: "СПИДОМЕТР\nНЕ ВРЁТ",
  },
  {
    src: null,
    label: "Крупный план — глаза / лобовое",
    beats: 2,
    enter: "flash",
    effect: "beatPunch",
  },
  {
    src: null,
    label: "Колёса, дым из-под резины",
    beats: 2,
    enter: "whipLeft",
    effect: "panRight",
  },
  {
    src: null,
    label: "Старт с линии",
    beats: 4,
    enter: "zoomBlur",
    effect: "punchOut",
    text: "Я — СКОРОСТЬ",
  },
  {
    src: null,
    label: "Проход по трассе, боковой ракурс",
    beats: 2,
    enter: "whipRight",
    effect: "panLeft",
  },
  {
    src: null,
    label: "Дрифт в повороте",
    beats: 2,
    enter: "glitch",
    effect: "shake",
  },
  {
    src: null,
    label: "Обгон, вид сзади",
    beats: 4,
    enter: "spin",
    effect: "punchIn",
  },
  {
    src: null,
    label: "Финиш / клетчатый флаг",
    beats: 4,
    enter: "flash",
    effect: "beatPunch",
    text: "КА-ЧАУ",
  },
  {
    src: null,
    label: "Кубок, замедление",
    beats: 4,
    enter: "slideUp",
    effect: "punchOut",
  },
  {
    src: null,
    label: "Финальный кадр",
    beats: 4,
    enter: "zoomBlur",
    effect: "still",
    text: "95",
  },
];
