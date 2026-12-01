// Підказки до завдань глави 10 курсу TypeScript: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_10: Record<string, readonly string[]> = {
  "ts-http-client": [
    "Адресу складайте так: <code>new URL(path, baseUrl).href</code>. Підставний <code>fetchFn</code> приймає адресу й необов'язкові налаштування: метод, заголовки й тіло. Для <code>GET</code> вистачить одного методу.",
    "Після запиту перевірте <code>reply.ok</code>: якщо ні, киньте <code>HttpError</code> з текстом із методу, шляху й статусу. Інакше розберіть <code>await reply.json()</code> і пропустіть через валідатор. Для <code>POST</code> додайте заголовок <code>Content-Type</code> і тіло <code>JSON.stringify(body)</code>.",
  ],
  "ts-api-types": [
    "Type guard <code>isUser</code> повертає булеве значення, але з типом <code>x is User</code>. Перевірте по черзі: це об'єкт, він не <code>null</code>, а поля <code>id</code> і <code>name</code> мають тип <code>number</code> і <code>string</code>.",
    "У <code>parseUser</code> спершу розберіть JSON як <code>unknown</code>. Якщо <code>isUser</code> підтвердив форму, повертайте дані з <code>error: null</code>, інакше <code>data: null</code> з повідомленням про некоректні дані.",
  ],
  "ts-router": [
    "У <code>match</code> спершу порівняйте кількість сегментів шаблону й шляху: якщо вона різна, збігу немає. Далі йдіть парами: сегмент на <code>:</code> зберігає значення в словник (розкодуйте через <code>decodeURIComponent</code>), решта мають бути рівними дослівно.",
    "У <code>handle</code> розбийте шлях по <code>/</code> і викиньте порожні сегменти. Проходьте маршрути й відрізняйте два випадки: шлях збігся і метод теж (виклик обробника), шлях збігся, а метод інший (405). Якщо шлях не збігся ніде, це 404.",
  ],
  "ts-middleware": [
    "Ланки виконуються по черзі: внутрішня функція <code>dispatch(index)</code> викликає ланку <code>index</code> і передає їй <code>next</code>, що запускає <code>dispatch(index + 1)</code>. Коли ланки закінчились, викликайте сам обробник.",
    "<code>authenticate</code> записує користувача в запит і викликає <code>next</code>. <code>requireUser</code> без користувача відповідає 401 і <code>next</code> не викликає взагалі. <code>catchErrors</code> огортає виклик <code>next</code> у <code>try/catch</code> і замість помилки повертає відповідь 500.",
  ],
  "ts-crud-api": [
    "У <code>update</code> спершу знайдіть запис у <code>Map</code>: немає — 404. Потім перевірте тіло: об'єкт, а поля <code>title</code> і <code>done</code>, якщо вони є, мають правильні типи. Оновлюйте лише ці поля, а <code>id</code> не чіпайте.",
    "<code>remove</code> використовує <code>delete</code> від <code>Map</code>: результат <code>true</code> означає, що запис був, тоді 204, інакше 404. У <code>list</code> розгляньте три значення параметра (відсутній, <code>\"true\"</code>/<code>\"false\"</code>, інше) і відсортуйте записи за <code>id</code>.",
  ],
  "ts-api-errors": [
    "У <code>switch (error.kind)</code> окрема гілка на кожен варіант. У <code>default</code> присвойте <code>error</code> змінній типу <code>never</code>: якщо колись додадуть новий вид помилки, компілятор одразу це покаже.",
    "У <code>validateSignup</code> не зупиняйтесь на першій помилці: перевірте всі поля незалежно й зберіть повідомлення в масив. Повторювати запит має сенс при серверних помилках 5xx і при 429.",
  ],
  "ts-pagination": [
    "Для сторінки зріз починається з <code>(page - 1) * pageSize</code> і має довжину <code>pageSize</code>. Кількість сторінок — <code>Math.ceil(total / pageSize)</code>, де <code>total</code> дорахуйте до нарізання.",
    "Спершу відфільтруйте (за <code>done</code>, якщо він заданий), потім відсортуйте на копії. Рядки з кирилицею порівнюйте через <code>localeCompare</code> з мовою <code>\"uk\"</code>. При рівному ключі остаточний порядок задає <code>id</code>.",
  ],
  "ts-rpc": [
    "Транспорт — це функція, що шукає обробник у таблиці за назвою методу й викликає його зі вхідними даними. Якщо обробника немає, кидайте <code>Error</code> із повідомленням про невідомий метод і його назвою.",
    "<code>Proxy</code> перехоплює звернення до будь-якого поля: у пастці <code>get</code> поверніть функцію, що приймає вхід і викликає <code>call</code> із назвою методу (<code>String(method)</code>, бо ключем може бути й символ) та входом.",
  ],
};
