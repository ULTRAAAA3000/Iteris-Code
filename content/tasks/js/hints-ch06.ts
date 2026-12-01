// Підказки до завдань глави 6 курсу JavaScript: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_06: Record<string, readonly string[]> = {
  "js-parse-quantity": [
    "Дві різні помилки — це дві різні перевірки в чіткому порядку: спершу тип (<code>typeof value !== \"number\"</code> веде до <code>TypeError</code>), потім уміст числа (<code>RangeError</code>). Для другої групи умов зручно скористатися <code>Number.isInteger</code>, який відсіює й дробові числа, і <code>NaN</code>.",
    "Тест перевіряє, що повідомлення містить отримане значення, тому вставте його в текст, наприклад через шаблонний рядок. Для рядка <code>\"abc\"</code> і для числа <code>101</code> це спрацює однаково. Межі 1 і 100 мають проходити, а 0 і 101 ні.",
  ],
  "js-validate-age": [
    "Власна помилка — це клас з <code>extends Error</code>. У конструкторі передайте повідомлення в <code>super</code> і задайте <code>this.name</code>: без цього ім'я буде просто <code>\"Error\"</code>, а тест перевіряє його. Для <code>validateAge</code> знову знадобиться <code>Number.isInteger</code>, адже рядок <code>\"25\"</code> не повинен проходити.",
    "У <code>parseJson</code> обгорніть <code>JSON.parse</code> у <code>try</code>/<code>catch</code> і в кожній гілці поверніть об'єкт потрібної форми. Текст помилки беріть фіксований, а не з <code>error.message</code>: тест чекає точно «Некоректний JSON».",
  ],
  "js-custom-errors": [
    "Обидва класи успадковують <code>Error</code>, але конструктори різні: <code>ValidationError</code> приймає поле й повідомлення, а <code>NotFoundError</code> сам складає повідомлення з назви ресурсу. Не забувайте викликати <code>super</code> перед зверненням до <code>this</code> і виставляти <code>name</code>.",
    "У <code>describeError</code> порядок перевірок важливий: <code>instanceof Error</code> спрацює і для обох власних класів, тому спершу питайте про найвужчі типи, а загальну <code>Error</code> залишайте напослідок. Усе, що не є помилкою, дає «Невідома помилка». Для <code>withContext</code> шукайте у конструкторі <code>Error</code> другий аргумент з опціями.",
  ],
  "js-first-success": [
    "Перебирайте функції по черзі циклом <code>for...of</code> і чекайте кожну через <code>await</code> усередині <code>try</code>. Щойно виклик вдався, одразу робіть <code>return</code>: так наступні функції взагалі не запустяться. Помилки з <code>catch</code> складайте у масив.",
    "Якщо цикл завершився без успіху, кидайте <code>AggregateError</code> із зібраним масивом і потрібним повідомленням (це і випадок порожнього списку, окремої гілки не треба). Звичайні синхронні функції теж працюють з <code>await</code>, тож розрізняти їх не потрібно. Не користуйтеся <code>Promise.any</code>: він запускає всі джерела одразу.",
  ],
  "js-safe-async": [
    "Для <code>attempt</code> потрібен <code>try</code>/<code>catch</code> навколо <code>await fn()</code>: так один блок ловить і синхронний виняток, і відхилений проміс. У кожній гілці повертайте об'єкт потрібної форми, жодного <code>throw</code> назовні.",
    "<code>collectResults</code> будується на <code>attempt</code>: проходьте елементи циклом <code>for...of</code> з <code>await</code> (послідовно, а не через <code>Promise.all</code>, адже тест перевіряє порядок викликів) і розкладайте результати у два масиви. У записи про помилку додайте і сам елемент, і причину. Порожній вхід дасть два порожні масиви без особливого коду.",
  ],
  "js-serialize-error": [
    "Спершу відокремте не-помилки через <code>instanceof Error</code> і поверніть <code>NonError</code> з <code>String(value)</code>. Для помилок збирайте <code>name</code>, <code>message</code> і <code>stack</code> прямо з екземпляра: так власний клас збереже своє ім'я, а <code>JSON.stringify</code> тут не допоможе.",
    "Поле <code>cause</code> додавайте лише тоді, коли воно справді є (перевірте через <code>in</code> чи <code>Object.hasOwn</code>, бо тест вимагає його відсутності), і серіалізуйте <b>рекурсивно</b>: причиною може бути рядок, а не помилка. Для <code>AggregateError</code> так само пройдіться по <code>errors</code> через <code>map</code> тією ж функцією.",
  ],
  "js-result-type": [
    "Це чотири дрібні функції. <code>ok</code> і <code>err</code> лише будують об'єкти потрібної форми, а <code>mapResult</code> і <code>unwrapOr</code> дивляться на прапорець <code>ok</code>: для успіху працюють зі значенням, для збою пропускають результат далі. Стартовий код просто повертає аргументи, тому його треба замінити.",
    "У <code>mapResult</code> збійний результат повертайте <i>без змін</i> і не викликайте <code>fn</code>. У <code>unwrapOr</code> орієнтуйтеся на прапорець, а не на саме значення: <code>ok(undefined)</code> має віддати <code>undefined</code>, а не запасне. У <code>parseJsonResult</code> у гілці помилки візьміть <code>error.message</code>.",
  ],
};
