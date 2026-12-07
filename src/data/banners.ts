// Банери профілю: широка картинка над аватаркою (кабінет, сторінка профілю, налаштування). Спільний каталог для сервера й клієнта.
// Більшість відкривається за досягнення (ok), решта видається подією (kind: "event") або в майбутньому магазині (kind: "shop").
// Будь-який банер власник може видати вручну в адмінці: рядок у user_banners.

export interface BannerStats { lessons: number; tasks: number; level: number; streakBest: number; coursesDone: number; deepCourses: number; quests: number; taskLangs: number }
export type BannerKind = "stat" | "event" | "shop";
export interface Banner { id: string; title: string; desc: string; img: string; kind: BannerKind; /** 1 = найпростіший … 5 = найважчий */ tier: number; ok: (s: BannerStats) => boolean }

const no = (): boolean => false;

export const BANNERS: readonly Banner[] = [
  { id: "green", title: "Перший крок", desc: "Пройдіть свій перший урок", img: "green", kind: "stat", tier: 1, ok: (s) => s.lessons >= 1 },
  { id: "quest", title: "Мисливець за квестами", desc: "Виконайте один квест тижня", img: "skyline", kind: "stat", tier: 2, ok: (s) => s.quests >= 1 },
  { id: "desk", title: "Друг платформи", desc: "Запросіть друга: коли він зареєструється за вашим посиланням, банер видається сам", img: "desk", kind: "event", tier: 2, ok: no },
  { id: "bookworm", title: "Книголюб", desc: "Пройдіть 40 уроків", img: "kawaii-sleep", kind: "stat", tier: 3, ok: (s) => s.lessons >= 40 },
  { id: "practice", title: "Практик", desc: "Розв'яжіть 15 завдань", img: "kawaii-code", kind: "stat", tier: 3, ok: (s) => s.tasks >= 15 },
  { id: "polyglot", title: "Поліглот", desc: "Розв'яжіть завдання щонайменше з трьох різних мов", img: "tech", kind: "stat", tier: 3, ok: (s) => s.taskLangs >= 3 },
  { id: "streak", title: "Незупинний", desc: "Серія 14 днів поспіль", img: "anime-pink", kind: "stat", tier: 4, ok: (s) => s.streakBest >= 14 },
  { id: "night", title: "Нічна зміна", desc: "Дійдіть до 8 рівня", img: "night-desk", kind: "stat", tier: 4, ok: (s) => s.level >= 8 },
  { id: "hacker", title: "Хакер", desc: "Розв'яжіть 50 завдань", img: "hacker", kind: "stat", tier: 4, ok: (s) => s.tasks >= 50 },
  { id: "city", title: "Легенда квестів", desc: "Виконайте 10 квестів тижня", img: "anime-blue", kind: "stat", tier: 4, ok: (s) => s.quests >= 10 },
  { id: "master", title: "Майстер курсів", desc: "Пройдіть повністю три курси: кожен урок відмічено, а практику кожного уроку розв'язано", img: "anime-white", kind: "stat", tier: 5, ok: (s) => s.deepCourses >= 3 },
  { id: "sakura", title: "Сакура", desc: "Скоро в магазині", img: "sakura", kind: "shop", tier: 5, ok: no },
];

export const bannerById = (id: unknown): Banner | undefined => BANNERS.find((b) => b.id === id);
export const bannerSrc = (id: unknown): string => { const b = bannerById(id); return b ? `/banners/${b.img}.webp` : ""; };
/** Банери, відкриті самими цифрами (без запису в базі) */
export const earnedBanners = (s: BannerStats): string[] => BANNERS.filter((b) => b.ok(s)).map((b) => b.id);
