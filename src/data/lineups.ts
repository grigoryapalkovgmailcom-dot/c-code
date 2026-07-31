import { COLORS } from "../theme";

export type Pt = { x: number; y: number };

export type NadeKind = "smoke" | "molotov" | "flash";

export type Lineup = {
  id: string;
  /** Заголовок раскидки */
  title: string;
  /** Что она даёт команде */
  purpose: string;
  kind: NadeKind;
  /** Откуда кидаем (точка на схеме) */
  from: Pt;
  /** Куда прилетает (точка на схеме) */
  to: Pt;
  /** Кривизна дуги полёта на схеме, в пикселях viewBox */
  bend: number;
  /** Где встать */
  stand: string;
  /** За что цепляемся глазами */
  aim: string;
  /** Тип броска */
  throwType: string;
  /** Короткий совет */
  tip: string;
  /** Положение прицела внутри «скриншота», 0..1 */
  crosshair: Pt;
  /** Силуэт ориентира в «скриншоте» */
  skyline: number[];
};

export const NADE_COLOR: Record<NadeKind, string> = {
  smoke: COLORS.smoke,
  molotov: COLORS.molotov,
  flash: COLORS.flash,
};

export const NADE_LABEL: Record<NadeKind, string> = {
  smoke: "СМОК",
  molotov: "МОЛОТОВ",
  flash: "ФЛЕШКА",
};

export const LINEUPS: Lineup[] = [
  {
    id: "ct",
    title: "Смок на CT",
    purpose: "Режет линию из CT-спавна на плент",
    kind: "smoke",
    from: { x: 232, y: 706 },
    to: { x: 470, y: 236 },
    bend: 150,
    stand: "Левый угол рампы, вплотную к стене",
    aim: "Правый край дальней крыши, чуть выше стыка",
    throwType: "Прыжок + бросок (jumpthrow)",
    tip: "Кидается первым: без него защита простреливает весь плент с CT.",
    crosshair: { x: 0.62, y: 0.34 },
    skyline: [0.62, 0.48, 0.55, 0.3, 0.44, 0.52, 0.38, 0.6],
  },
  {
    id: "jungle",
    title: "Смок Jungle",
    purpose: "Закрывает джангл и подпор сверху",
    kind: "smoke",
    from: { x: 246, y: 690 },
    to: { x: 543, y: 262 },
    bend: 120,
    stand: "Тот же угол рампы, один шаг вправо",
    aim: "Стык двух балок над проходом",
    throwType: "Бросок стоя, без прыжка",
    tip: "Ставится сразу после CT — вдвоём они отрезают весь верх.",
    crosshair: { x: 0.5, y: 0.29 },
    skyline: [0.5, 0.36, 0.58, 0.42, 0.34, 0.5, 0.46, 0.55],
  },
  {
    id: "stairs",
    title: "Смок Stairs",
    purpose: "Гасит лесенку и ротацию через неё",
    kind: "smoke",
    from: { x: 250, y: 676 },
    to: { x: 428, y: 214 },
    bend: 175,
    stand: "Рампа, у правого края ящика",
    aim: "Угол крыши слева от антенны",
    throwType: "Прыжок + бросок (jumpthrow)",
    tip: "Третий смок в связке. Дальше выход идёт «в темноте» для CT.",
    crosshair: { x: 0.38, y: 0.31 },
    skyline: [0.4, 0.3, 0.52, 0.46, 0.6, 0.38, 0.5, 0.58],
  },
  {
    id: "connector",
    title: "Молотов в Connector",
    purpose: "Выжигает подпор из коннектора",
    kind: "molotov",
    from: { x: 240, y: 698 },
    to: { x: 430, y: 300 },
    bend: 130,
    stand: "Рампа, ближе к центру прохода",
    aim: "Нижний край балки над коннектором",
    throwType: "Бросок стоя, с шага вперёд",
    tip: "Кидать одновременно со смоками, а не после — иначе догорит впустую.",
    crosshair: { x: 0.55, y: 0.44 },
    skyline: [0.44, 0.52, 0.36, 0.48, 0.58, 0.4, 0.5, 0.46],
  },
  {
    id: "palace",
    title: "Флешка над Palace",
    purpose: "Ослепляет защиту прямо перед выходом",
    kind: "flash",
    from: { x: 272, y: 582 },
    to: { x: 236, y: 336 },
    bend: -70,
    stand: "Дворец, у левой колонны",
    aim: "Верхний срез арки, небо над ней",
    throwType: "Прыжок + бросок (pop-flash)",
    tip: "Бросает саппорт, выходит напарник — сам от неё легко ослепнуть.",
    crosshair: { x: 0.47, y: 0.18 },
    skyline: [0.56, 0.44, 0.5, 0.6, 0.42, 0.38, 0.54, 0.5],
  },
];
