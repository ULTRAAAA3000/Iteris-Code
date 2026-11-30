// Завантаження уроків і структури курсів із сервера. Доступно лише після входу: у публічній збірці текстів уроків немає.
import { setOutline } from "./data.ts";
import type { Project, ProgramProject } from "./projects/types.ts";
import type { LessonPayload, Outline } from "./types.ts";
import { ui } from "./ui.ts";

const lessons = new Map<string, LessonPayload>();
const projects = new Map<string, Project | ProgramProject>();
const failedProjects = new Set<string>();
const loadingProjects = new Set<string>();
const failed = new Set<string>();
const loading = new Set<string>();
let outlineOk = false;

const blocks = new Map<string, string>();
export const courseBlock = (k: string): string | undefined => blocks.get(k);

const getJson = async <T>(url: string, onError?: (status: number, body: { error?: string; reason?: string } | null) => void): Promise<T | null> => {
  try {
    const r = await fetch(url, { credentials: "same-origin" });
    if (r.ok) return (await r.json()) as T;
    if (onError) onError(r.status, await r.json().catch(() => null));
    return null;
  } catch {
    return null;
  }
};

/** Структура курсів (назви уроків, глави, завдання). Повертає false, якщо не вдалося завантажити */
export async function loadOutline(): Promise<boolean> {
  const o = await getJson<Outline>("/api/courses");
  setOutline(o);
  outlineOk = !!o;
  return outlineOk;
}
export const outlineLoaded = (): boolean => outlineOk;

/** Вихід із акаунта: забуваємо все, що було завантажено */
export function clearContent(): void {
  setOutline(null);
  outlineOk = false;
  lessons.clear();
  failed.clear();
  projects.clear();
  failedProjects.clear();
}

const key = (k: string, n: number): string => k + "/" + n;
export const cachedLesson = (k: string, n: number): LessonPayload | undefined => lessons.get(key(k, n));
export const lessonFailed = (k: string, n: number): boolean => failed.has(key(k, n));
export const retryLesson = (k: string, n: number): void => { failed.delete(key(k, n)); };

/** Завантажує урок k/n (один запит на урок, результат запам'ятовується) і після відповіді перемальовує сторінку */
export function fetchLesson(k: string, n: number): void {
  const id = key(k, n);
  if (lessons.has(id) || loading.has(id)) return;
  loading.add(id);
  void getJson<LessonPayload>(`/api/lesson?k=${encodeURIComponent(k)}&n=${n}`, (status, body) => { if (status === 423 && body?.error === "course_blocked") blocks.set(k, body.reason ?? ""); }).then((p) => {
    loading.delete(id);
    if (p) lessons.set(id, p); else failed.add(id);
    ui.render();
  });
}

export const cachedProject = (id: string): Project | ProgramProject | undefined => projects.get(id);
export const projectFailed = (id: string): boolean => failedProjects.has(id);
export const retryProject = (id: string): void => { failedProjects.delete(id); };

/** Завантажує проєкт за ТЗ (умови, вимоги, перевірки): один запит на проєкт, потім перемальовує сторінку */
export function fetchProject(id: string): void {
  if (projects.has(id) || loadingProjects.has(id)) return;
  loadingProjects.add(id);
  void getJson<Project | ProgramProject>(`/api/project?id=${encodeURIComponent(id)}`).then((p) => {
    loadingProjects.delete(id);
    if (p) projects.set(id, p); else failedProjects.add(id);
    ui.render();
  });
}
