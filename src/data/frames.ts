export interface FrameStats { lessons: number; level: number; streakBest: number; coursesDone: number; quests: number }
export interface Frame { id: string; title: string; desc: string; ok: (s: FrameStats) => boolean }

export const FRAMES: readonly Frame[] = [
  { id: "copper", title: "Мідна", desc: "Пройдіть перший урок", ok: (s) => s.lessons >= 1 },
  { id: "silver", title: "Срібна", desc: "Дійдіть до 3 рівня", ok: (s) => s.level >= 3 },
  { id: "flame", title: "Вогняна", desc: "Серія 7 днів поспіль", ok: (s) => s.streakBest >= 7 },
  { id: "neon", title: "Неонова", desc: "Виконайте 3 квести тижня", ok: (s) => s.quests >= 3 },
  { id: "gold", title: "Золота", desc: "Дійдіть до 8 рівня", ok: (s) => s.level >= 8 },
  { id: "diamond", title: "Діамантова", desc: "Пройдіть усі уроки одного курсу", ok: (s) => s.coursesDone >= 1 },
  { id: "rainbow", title: "Веселкова", desc: "Виконайте 10 квестів тижня", ok: (s) => s.quests >= 10 },
  { id: "legend", title: "Легенда", desc: "Виконайте 25 квестів тижня", ok: (s) => s.quests >= 25 },
];

export const frameById = (id: unknown): Frame | undefined => FRAMES.find((f) => f.id === id);
export const unlockedFrames = (s: FrameStats): string[] => FRAMES.filter((f) => f.ok(s)).map((f) => f.id);
export const frameClass = (id: unknown): string => (frameById(id) ? "fr-" + (id as string) : "");
