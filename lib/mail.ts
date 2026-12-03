// Надсилання листів через Resend (HTTP API, працює у Cloudflare Workers без SMTP)
import type { Env } from "./env.ts";
import { mark, renderMail } from "./mail-template.ts";

export const mailConfigured = (env: Pick<Env, "RESEND_API_KEY" | "MAIL_FROM">): boolean => Boolean(env.RESEND_API_KEY && env.MAIL_FROM);

export async function sendMail(env: Pick<Env, "RESEND_API_KEY" | "MAIL_FROM">, to: string, subject: string, text: string, replyTo?: string, html?: string): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text, ...(html ? { html } : {}), ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

export interface MailBody { subject: string; text: string; html: string }

export const verifyMail = (link: string): MailBody => ({
  subject: "Підтвердіть пошту — Iteris Code",
  text: `Вітаємо в Iteris Code!\n\nЩоб завершити реєстрацію, підтвердіть пошту за посиланням (діє 24 години):\n${link}\n\nЯкщо ви не реєструвалися, просто проігноруйте цей лист.`,
  html: renderMail({
    preheader: "Один клік, і можна вчитися: підтвердіть пошту.",
    code: `<span style="color:#FFE45C">if</span> (пошта.<span style="color:#FFFFFF">підтверджена</span>) { почнемо(); }`,
    title: `Вітаємо в Iteris Code! Лишилось ${mark("підтвердити пошту")}`,
    paras: ["Натисніть кнопку, щоб завершити реєстрацію. Після цього відкриються курси, практика й ваш особистий кабінет з прогресом."],
    cta: { label: "Підтвердити пошту", url: link }, fallback: true, chips: ["⏱ Діє 24 години"],
    foot: "Ви отримали цей лист, бо ця адреса вказана під час реєстрації на Iteris Code. Якщо це були не ви, просто проігноруйте лист: акаунт не буде активований.",
  }),
});

export const resetMail = (link: string): MailBody => ({
  subject: "Відновлення пароля — Iteris Code",
  text: `Ми отримали запит на відновлення пароля.\n\nЩоб задати новий пароль, перейдіть за посиланням (діє 1 годину):\n${link}\n\nЯкщо це були не ви, просто проігноруйте цей лист: ваш пароль не зміниться.`,
  html: renderMail({
    preheader: "Посилання для нового пароля діє одну годину.",
    code: `пароль = <span style="color:#FFE45C">новий</span>();`,
    title: `Відновлення ${mark("пароля")}`,
    paras: ["Ми отримали запит на відновлення пароля до вашого акаунта. Натисніть кнопку й задайте новий пароль.", "Якщо це були не ви, нічого не робіть: поточний пароль залишиться чинним."],
    cta: { label: "Задати новий пароль", url: link }, fallback: true, chips: ["⏱ Діє 1 годину", "🔒 Одноразове посилання"],
    foot: "Ви отримали цей лист, бо хтось запросив відновлення пароля для цієї адреси на Iteris Code. Нікому не пересилайте це посилання.",
  }),
});

/** Службовий лист команді про нове звернення (дані користувача екрануються) */
export const supportMail = (topic: string, rows: readonly (readonly [string, string])[], message: string): MailBody => ({
  subject: `[Iteris Code] ${topic}`,
  text: `Тема: ${topic}\n` + rows.map(([k, v]) => `${k}: ${v}`).join("\n") + "\n\n" + message,
  html: renderMail({
    preheader: message.slice(0, 90),
    code: `<span style="color:#FFE45C">нове</span> звернення();`,
    title: `Нове звернення: ${mark(topic)}`,
    rows, quote: message,
    foot: "Службовий лист. Щоб відповісти, натисніть «Відповісти»: адреса користувача вже вказана у відповіді.",
  }),
});
