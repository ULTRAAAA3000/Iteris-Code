// Фірмовий шаблон листів Iteris Code: таблична верстка з inline-стилями (так листи однаково читаються в Gmail, Outlook, Apple Mail),
// кольори й «клавішна» кнопка з сайту, темна тема через prefers-color-scheme там, де поштовик її підтримує.
// Увесь текст, що потрапляє в HTML, проходить через esc(): у листі підтримки це чужі дані.

export const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Підсвічений «маркером» фрагмент заголовка */
export const mark = (s: string): string => `<span class="mk" style="background:#FFE45C;color:#14213D;padding:0 6px;border-radius:6px">${esc(s)}</span>`;

export const SITE = "https://iteris-code.org";
const FONT = "'Onest','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Courier New',monospace";

export interface MailView {
  /** Прихований рядок, який поштовик показує поруч із темою */
  preheader: string;
  /** Декоративний рядок «коду» у шапці (HTML зі span-ами, без користувацьких даних) */
  code?: string;
  /** Заголовок (уже HTML: esc/mark) */
  title: string;
  /** Абзаци (звичайний текст) */
  paras?: readonly string[];
  cta?: { label: string; url: string };
  /** Запасне посилання під кнопкою, якщо кнопка не натискається */
  fallback?: boolean;
  /** Плашки під кнопкою, наприклад «Діє 24 години» */
  chips?: readonly string[];
  /** Таблиця «поле: значення» (лист підтримки) */
  rows?: readonly (readonly [string, string])[];
  /** Блок довгого тексту (повідомлення користувача, перенос рядків зберігається) */
  quote?: string;
  /** Дрібний текст унизу: чому прийшов лист */
  foot: string;
}

const STYLE = `
@media (prefers-color-scheme: dark){
  .bg{background:#0B1020 !important}.card{background:#171F36 !important;border-color:#2B3963 !important}
  .ink{color:#EAEFFC !important}.mut{color:#9CA9C9 !important}.sub{background:#182240 !important;border-color:#2B3963 !important}
  .hd{background:#0F1526 !important}.btn{background:#86A2FF !important;border-color:#EAEFFC !important}.btn a{color:#0F1526 !important}
  .ln,.lk{color:#86A2FF !important}.rw{border-color:#2B3963 !important}
}
@media (max-width:620px){.card{border-radius:14px !important}.pad{padding-left:20px !important;padding-right:20px !important}.h1{font-size:23px !important}}
`;

export function renderMail(v: MailView): string {
  const paras = (v.paras ?? []).map((p) => `<p class="ink" style="margin:0 0 14px;font:400 16px/1.6 ${FONT};color:#14213D">${esc(p)}</p>`).join("");
  const cta = v.cta ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 6px"><tr><td class="btn" bgcolor="#2F5BEA" style="background:#2F5BEA;border:2px solid #14213D;border-bottom-width:5px;border-radius:12px">
      <a href="${esc(v.cta.url)}" target="_blank" style="display:inline-block;padding:14px 30px;font:800 16px/1.2 ${FONT};color:#FFFFFF;text-decoration:none">${esc(v.cta.label)} &rarr;</a></td></tr></table>` : "";
  const fb = v.cta && v.fallback ? `<p class="mut" style="margin:18px 0 6px;font:400 13px/1.5 ${FONT};color:#56637F">Кнопка не натискається? Скопіюйте посилання в браузер:</p>
    <div class="sub" style="padding:10px 12px;border:1px solid #C8D3EA;border-radius:10px;background:#E3EAF7;font:400 12px/1.5 ${MONO};color:#14213D;word-break:break-all"><a href="${esc(v.cta.url)}" class="ink" style="color:#14213D;text-decoration:none">${esc(v.cta.url)}</a></div>` : "";
  const chips = (v.chips ?? []).length ? `<p style="margin:18px 0 0">${(v.chips ?? []).map((c) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 12px;border:2px solid #14213D;border-radius:99px;background:#FFE45C;color:#14213D;font:700 12px/1.2 ${FONT}">${esc(c)}</span>`).join("")}</p>` : "";
  const rows = (v.rows ?? []).length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 16px;border-collapse:collapse">${(v.rows ?? []).map(([k, val]) => `<tr><td class="mut rw" valign="top" style="padding:7px 12px 7px 0;border-bottom:1px solid #E3EAF7;width:96px;font:700 12px/1.5 ${FONT};color:#56637F;text-transform:uppercase;letter-spacing:.04em">${esc(k)}</td><td class="ink rw" style="padding:7px 0;border-bottom:1px solid #E3EAF7;font:400 14px/1.5 ${FONT};color:#14213D;word-break:break-word">${esc(val)}</td></tr>`).join("")}</table>` : "";
  const quote = v.quote ? `<div class="sub ink" style="padding:14px 16px;border:2px solid #14213D;border-left-width:6px;border-radius:10px;background:#E3EAF7;font:400 15px/1.6 ${FONT};color:#14213D;white-space:pre-wrap;word-break:break-word">${esc(v.quote)}</div>` : "";
  const code = v.code ? `<div class="ln" style="margin-top:16px;font:400 13px/1.5 ${MONO};color:#86A2FF">${v.code}</div>` : "";
  return `<!doctype html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>Iteris Code</title><style>${STYLE}</style></head>
<body class="bg" style="margin:0;padding:0;background:#EEF2FB">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(v.preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EEF2FB" style="background:#EEF2FB"><tr><td align="center" style="padding:28px 12px">
  <table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background:#FFFFFF;border:2px solid #14213D;border-radius:18px;overflow:hidden;box-shadow:0 6px 0 #14213D">
    <tr><td class="hd pad" bgcolor="#14213D" style="background:#14213D;padding:22px 32px 20px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td bgcolor="#FFE45C" align="center" style="width:38px;height:38px;background:#FFE45C;border:2px solid #FFFFFF;border-radius:11px;font:800 15px/38px ${MONO};color:#14213D">&lt;/&gt;</td>
        <td style="padding-left:12px;font:800 20px/1 ${FONT};color:#FFFFFF;letter-spacing:-.01em"><a href="${SITE}" style="color:#FFFFFF;text-decoration:none">Iteris Code</a></td>
      </tr></table>${code}
    </td></tr>
    <tr><td class="pad" style="padding:32px 32px 28px">
      <h1 class="h1 ink" style="margin:0 0 18px;font:800 28px/1.25 ${FONT};color:#14213D;letter-spacing:-.01em">${v.title}</h1>
      ${paras}${rows}${quote}${cta}${chips}${fb}
    </td></tr>
    <tr><td class="sub pad" bgcolor="#E3EAF7" style="padding:18px 32px;background:#E3EAF7;border-top:2px solid #14213D">
      <p class="mut" style="margin:0 0 6px;font:400 12px/1.55 ${FONT};color:#56637F">${esc(v.foot)}</p>
      <p class="mut" style="margin:0;font:700 12px/1.55 ${FONT};color:#56637F">Iteris Code · <a class="lk" href="${SITE}" style="color:#2F5BEA;text-decoration:none">iteris-code.org</a></p>
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}
