// Підказки до завдань глави 8 курсу TypeScript: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_08: Record<string, readonly string[]> = {
  "ts-module-exports": [
    "Файл стає модулем, коли в ньому є хоч один <code>export</code>. Поставте його перед типом <code>Mode</code>, константою <code>MODES</code> і функцією <code>parseMode</code>, а перед класом напишіть <code>export default</code>.",
    "У <code>parseMode</code> спершу приведіть текст до нижнього регістру, а потім пройдіть <code>MODES</code> і поверніть режим, що збігся. Якщо збігу немає, повертайте <code>null</code>. Так компілятор знатиме, що результат належить типу <code>Mode</code>.",
  ],
  "ts-dates-utc": [
    "Не змінюйте передану дату: зробіть копію через <code>new Date(date.getTime())</code> і змінюйте її. Для додавання днів скористайтеся парою <code>getUTCDate</code> та <code>setUTCDate</code>, вони самі переходять через межу місяця.",
    "Різниця в добах — це різниця в мілісекундах, поділена на кількість мілісекунд у добі (86 400 000), з округленням. Рядок <code>РРРР-ММ-ДД</code> дасть перші 10 символів з <code>toISOString()</code>.",
  ],
  "ts-json-parse": [
    "Результат <code>JSON.parse</code> спершу розглядайте як <code>unknown</code>, а перевіряйте вручну: об'єкт, не <code>null</code>, потім тип кожного поля. Для <code>tags</code> знадобляться <code>Array.isArray</code> і <code>every</code>.",
    "Розбір помістіть у <code>try</code>, а якщо він упав або форма не збіглася, повертайте <code>null</code>. Для гарного виводу <code>JSON.stringify</code> приймає третім аргументом кількість пробілів відступу.",
  ],
  "ts-regex-log": [
    "Іменована група пишеться як <code>(?&lt;day&gt;...)</code>, а значення потім лежить у <code>match.groups.day</code>. Прапорець <code>m</code> робить <code>^</code> і <code>$</code> межами рядка, а <code>g</code> потрібен для <code>matchAll</code>.",
    "<code>matchAll</code> повертає всі збіги, тож пройдіть їх циклом. Оскільки <code>groups</code> може бути <code>undefined</code>, перевіряйте його перед читанням. Некоректні рядки просто не збігаються з виразом.",
  ],
  "ts-plural-uk": [
    "<code>new Intl.PluralRules(\"uk\").select(count)</code> повертає категорію слова: <code>one</code>, <code>few</code>, <code>many</code> чи <code>other</code>. Потрібну форму беріть зі словника форм за цим ключем.",
    "Для числа з нулями на початку перетворіть його на рядок і викличте <code>padStart(3, \"0\")</code>. Далі додайте пробіл і слово у правильній формі.",
  ],
  "ts-money-cents": [
    "Гроші рахують цілими копійками, бо дробові числа неточні. Розбийте рядок по крапці, цілу частину помножте на 100, а дробову доповніть нулями справа до двох цифр (<code>padEnd</code>).",
    "Для форматування цілі гривні — це цілочисельне ділення копійок на 100, а копійки — остача від ділення. Остачу доповніть нулем зліва до двох цифр (<code>padStart</code>).",
  ],
  "ts-iterable-range": [
    "Метод <code>*[Symbol.iterator]()</code> — це генератор, який робить клас придатним для <code>for...of</code>. Просто пройдіть циклом від <code>from</code> до <code>to</code> включно з кроком <code>step</code> і віддайте кожне число через <code>yield</code>.",
    "У <code>zip</code> візьміть ітератор у кожного джерела і в нескінченному циклі викликайте <code>next()</code> в обох. Щойно хоч одне дало <code>done</code>, вийдіть із генератора, інакше віддайте пару.",
  ],
  "ts-immutable-cart": [
    "Замість зміни на місці повертайте новий об'єкт: розгорніть старий і перекрийте лише змінене поле. Для масиву додавання виглядає як <code>[...cart.items, item]</code> без <code>push</code>.",
    "Вкладений об'єкт теж треба копіювати, якщо ви його змінюєте: <code>owner</code> розгортається окремо. <code>structuredClone</code> робить повну глибоку копію, тому масив <code>items</code> після нього вже не спільний.",
  ],
  "ts-url-query": [
    "<code>new URL(path, base)</code> складає повну адресу. Параметри додає <code>url.searchParams.set</code> для звичайних значень (число спершу перетворіть на рядок) і <code>append</code> для кожного елемента масиву.",
    "Для читання створіть <code>new URLSearchParams(search)</code>. Сторінка — це ціле число від 1, а при будь-якій іншій відповіді повертайте 1. Усі теги дасть <code>getAll(\"tag\")</code>.",
  ],
  "ts-global-augment": [
    "Блок <code>declare global</code> дописує опис до вбудованого інтерфейсу <code>Array&lt;T&gt;</code>: оголосіть там сигнатуру <code>last(): T | undefined</code>. Він працює лише у файлі-модулі, тому <code>export {}</code> на початку лишається.",
    "Реалізація — присвоєння функції в <code>Array.prototype.last</code>. Параметр <code>this: unknown[]</code> каже, що всередині <code>this</code> є масивом. Останній елемент — це <code>this[this.length - 1]</code>.",
  ],
  "ts-dom-fakes": [
    "Тип <code>Pick&lt;HTMLInputElement, \"value\"&gt;</code> бере з великого DOM-типу лише потрібне поле, тому в тесті достатньо звичайного об'єкта з цим полем. Читайте <code>form.name.value</code>, <code>form.email.value</code> і <code>form.agree.checked</code>.",
    "Перевірки незалежні, тож складіть масив повідомлень у трьох окремих <code>if</code>: порожнє ім'я після <code>trim()</code>, пошта без символу <code>@</code> (<code>includes</code>) та відсутня згода.",
  ],
  "ts-tsconfig-check": [
    "Коментарі видаляють двома регулярними виразами: блокові <code>/* ... */</code> (разом з переносами рядків, тут допоможе клас <code>[\\s\\S]</code>) і рядкові <code>//</code> до кінця рядка (прапорець <code>m</code>). Робіть із прапорцем <code>g</code>, щоб замінити всі входження.",
    "Розбір очищеного тексту в <code>try/catch</code>, при помилці <code>null</code>. Поле <code>compilerOptions</code> має тип <code>unknown</code>, тож перевірте, що це об'єкт, і лише тоді дивіться на прапорці: шукайте ті, що не дорівнюють <code>true</code>.",
  ],
};
