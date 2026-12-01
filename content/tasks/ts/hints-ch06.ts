// Підказки до завдань глави 6 курсу TypeScript: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_06: Record<string, readonly string[]> = {
  "ts-try-catch": [
    "У <code>catch</code> змінна помилки має тип <code>unknown</code>: кинути можна що завгодно. Щоб прочитати <code>message</code>, спершу перевірте <code>error instanceof Error</code>, а для решти випадків скористайтеся <code>String(error)</code>.",
    "Розбір JSON помістіть у блок <code>try</code>, а в <code>catch</code> поверніть запасне значення. Некоректний текст змусить <code>JSON.parse</code> кинути помилку, і саме її ви тут перехоплюєте.",
  ],
  "ts-custom-errors": [
    "Власна помилка — клас з <code>extends Error</code>. У конструкторі першим рядком викличте <code>super(message)</code>, потім задайте <code>this.name</code>. Поле <code>field</code> зручно оголосити параметром-властивістю.",
    "Перевіряйте діапазон так, щоб <code>NaN</code> теж вважався некоректним. У <code>loadAge</code> загорніть розбір і перевірку в <code>try/catch</code> і киньте нову помилку, передавши початкову в другому аргументі як <code>{ cause: error }</code>.",
  ],
  "ts-discriminated": [
    "У кожного варіанту є поле-мітка (<code>kind</code> або <code>status</code>) із літеральним значенням. Перевірка цієї мітки звужує тип, тож усередині гілки доступні саме поля цього варіанту.",
    "Площа кола — <code>Math.PI</code> на квадрат радіуса, прямокутника — добуток сторін. У <code>describeState</code> розгляньте стани через <code>switch</code> за <code>status</code>: у <code>done</code> є поле <code>data</code>, у <code>error</code> поле <code>message</code>.",
  ],
  "ts-exhaustive": [
    "Компілятор не скомпілює код, поки не розглянуто новий варіант. Додайте у <code>perimeter</code> гілку <code>case \"triangle\"</code> і поверніть суму трьох сторін.",
    "Те саме зробіть у словнику підписів: додайте відсутній ключ <code>triangle</code> з потрібним текстом. Функцію <code>assertNever</code> не прибирайте, вона страхує від забутих варіантів у майбутньому.",
  ],
  "ts-result": [
    "<code>Result</code> повертає або <code>{ ok: true, value }</code>, або <code>{ ok: false, error }</code> замість того щоб кидати помилку. Порожній рядок перетворюється через <code>Number</code> на 0, тому його треба відсіяти окремо.",
    "Порт має бути цілим числом від 1 до 65535, тому перевірки йдуть у двох кроках з різними повідомленнями. У <code>mapResult</code> перевірте <code>result.ok</code>: для успіху застосуйте функцію, а помилку поверніть без змін.",
  ],
  "ts-type-guards": [
    "Функція з типом результату <code>value is User</code> повертає булеве значення, але ще й вчить TypeScript, що після <code>true</code> значення має тип <code>User</code>. Усередині перевіряйте тип поетапно: об'єкт, не <code>null</code>, наявність полів, їхні типи.",
    "Для масиву рядків <code>Array.isArray</code> разом з <code>every</code> перевіряє кожен елемент. У <code>parseUsers</code> спершу переконайтеся, що вхід — масив, а тоді відфільтруйте його через <code>isUser</code> як предикат.",
  ],
  "ts-assertions": [
    "Функція із сигнатурою <code>asserts condition</code> нічого не повертає, а при хибній умові кидає помилку. Після її виклику TypeScript вважає умову істинною. Тіло кожної з двох функцій — це одна перевірка й <code>throw new Error(message)</code>.",
    "У <code>parseConfig</code> спершу перевірте, що дані — непорожній об'єкт, потім достаньте <code>host</code> і <code>port</code> з перевіркою через <code>in</code>. Потім викличте <code>assertIsString</code> для хоста й <code>assert</code> для порту з потрібними повідомленнями.",
  ],
};
