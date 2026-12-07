// Типи середовища Cloudflare Pages Functions
export interface Env {
  DB: D1Database;
  /** Статичні файли сайту (підставляє Cloudflare Pages): із них береться index.html для сторінок профілів */
  ASSETS?: Fetcher;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  SESSION_SECRET?: string;
  /** Домен, на якому cookie сесії діє і на піддоменах (кабінет живе на dashboard.<домен>). За замовчуванням iteris-code.org */
  COOKIE_DOMAIN?: string;
  /** Cloudflare Turnstile: публічний ключ віджета (його бачить браузер) */
  TURNSTILE_SITE_KEY?: string;
  /** Cloudflare Turnstile: секретний ключ перевірки на сервері */
  TURNSTILE_SECRET_KEY?: string;
  /** Resend: ключ API для листів (підтвердження пошти, відновлення пароля) */
  RESEND_API_KEY?: string;
  /** Адреса відправника, наприклад "Iteris Code <noreply@your-domain>" */
  MAIL_FROM?: string;
  /** Куди пересилати звернення з форми підтримки (/contact). Без нього звернення лише зберігаються в базі */
  SUPPORT_EMAIL?: string;
  /** Пошти власників через кому: лише їм відкривається закрита сторінка /admin з аналітикою */
  ADMIN_EMAILS?: string;
  /** Хеш пароля власника (users.password_hash): дозволяє /admin для входу поштою й паролем без листів */
  ADMIN_PASSWORD?: string;
  /** Google Search Console: email сервісного акаунта, якого додано користувачем ресурсу в Search Console */
  GSC_CLIENT_EMAIL?: string;
  /** Google Search Console: приватний ключ сервісного акаунта (PEM, переноси можна писати як \n) */
  GSC_PRIVATE_KEY?: string;
  /** Google Search Console: ресурс, наприклад sc-domain:iteris-code.org або https://iteris-code.org/ */
  GSC_SITE?: string;
  /** Lemon Squeezy: секрет подписи вебхука */
  LEMONSQUEEZY_WEBHOOK_SECRET?: string;
  /** Lemon Squeezy: ссылка на оплату тарифа Pro, например https://магазин.lemonsqueezy.com/checkout/buy/<id> */
  LEMONSQUEEZY_CHECKOUT_URL?: string;
  /** Необязательно: принимать события только для этого варианта товара */
  LEMONSQUEEZY_VARIANT_ID?: string;
}

export interface UserRow {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  is_pro: number;
  pro_until: string | null;
  streak_count: number;
  last_active_at: string | null;
  /** Публічний профіль (етап 4): нікнейм, вибраний герой-аватарка */
  nick?: string | null;
  avatar_id?: string | null;
  frame_id?: string | null;
  banner_id?: string | null;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  isPro: boolean;
  proUntil: string | null;
  streak: number;
  /** Серію вже продовжено сьогодні (за UTC): будь-яка зарахована дія, зокрема повторне розв'язання, де нового запису в історії немає */
  streakToday?: boolean;
  /** Нікнейм публічного профілю (задається один раз) і вибраний герой-аватарка */
  nick?: string | null;
  avatarId?: string | null;
  frameId?: string | null;
}
