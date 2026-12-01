// Підказки до завдань глави 8 курсу Python: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_08: Record<string, readonly string[]> = {
  "python-text-cleanup": [
    "Метод <code>translate</code> працює з таблицею замін, яку будує <code>str.maketrans</code>: якщо передати йому третім аргументом рядок із символами, усі вони видаляться.",
    "Щоб замінити будь-які групи пробілів одним, розбийте текст через <code>split()</code> без аргументів і склейте через <code>\" \".join</code>. У <code>parse_pairs</code> метод <code>partition(\"=\")</code> повертає трійку «ключ, роздільник, значення», і з неї зручно розпакувати потрібні частини.",
  ],
  "python-files-stringio": [
    "<code>StringIO</code> поводиться як файл, тому працюють ті самі методи, що й у файлів: <code>write</code> дописує рядок, <code>read</code> повертає весь вміст.",
    "Метод <code>write</code> сам не ставить переносу рядка, тож додайте <code>\\n</code> до кожного рядка. Читаючи, розбийте вміст на рядки методом <code>splitlines()</code>: він прибирає символи переносу.",
  ],
  "python-dates": [
    "<code>date.fromisoformat</code> перетворює рядок на дату. Різниця двох дат це об'єкт <code>timedelta</code>, у якого є атрибут <code>days</code>.",
    "Зсув дати робиться додаванням <code>timedelta(days=n)</code>, а назад у рядок ISO повертає метод <code>isoformat()</code>. Метод <code>weekday()</code> повертає число від 0 (понеділок), яке одразу є індексом у списку <code>NAMES</code>.",
  ],
  "python-stats-summary": [
    "У модулі <code>statistics</code> усі потрібні функції вже є: <code>mean</code>, <code>median</code>, <code>mode</code> і <code>pstdev</code>. Достатньо викликати кожну для списку й скласти результати у словник із потрібними ключами.",
    "Для <code>same_with_seed</code> створіть два окремі генератори <code>random.Random(seed)</code> з однаковим числом, видайте з кожного по три числа <code>randint</code> і порівняйте два списки.",
  ],
  "python-json-csv": [
    "<code>json.loads</code> перетворює JSON-рядок на звичайні списки та словники, з якими працюєте як зазвичай: для суми підійде <code>sum</code> із генератором по замовленнях.",
    "<code>json.dumps</code> за замовчуванням записує кирилицю як <code>\\uXXXX</code>: щоб вона лишилась читабельною, передайте <code>ensure_ascii=False</code>. Roundtrip це перетворення туди й назад: у JSON немає кортежів, тому один із типів у результаті зміниться.",
  ],
  "python-json-codec": [
    "Параметр <code>default</code> у <code>json.dumps</code> це функція, яку JSON викликає для значень, що він не вміє записати сам (як-от дата): вона має повернути щось записуване, наприклад рядок через <code>isoformat()</code>.",
    "<code>asdict</code> перетворює dataclass на словник. У <code>decode_event</code> спершу розберіть JSON, а потім зберіть <code>Event</code>, перетворивши рядок дати назад через <code>date.fromisoformat</code>.",
  ],
  "python-regex-extract": [
    "Рядки для регулярних виразів пишіть сирими (<code>r\"...\"</code>), щоб зворотний слеш не вважався екрануванням. <code>\\d</code> це одна цифра, <code>{4}</code> означає «рівно чотири рази», тож дату складіть із груп цифр, розділених дефісами.",
    "Для пошти потрібні символи перед <code>@</code>, знак <code>@</code>, домен, крапка й закінчення. <code>re.findall</code> повертає список усіх збігів, а <code>re.sub</code> замінює кожен збіг заданим рядком.",
  ],
  "python-csv-report": [
    "<code>DictReader</code> читає CSV і віддає кожен рядок таблиці як словник «заголовок → значення». Він працює з файлоподібним об'єктом, тож рядок спершу загорніть в <code>io.StringIO</code>.",
    "Усі значення в CSV текстові, тому перед множенням перетворіть їх на числа. Підсумок накопичуйте у словнику через <code>get(ключ, 0)</code>.",
    "<code>DictWriter</code> пише словники: спершу <code>writeheader()</code>, потім <code>writerow()</code> для кожної категорії, а готовий текст візьміть із буфера через <code>getvalue()</code>.",
  ],
  "python-logging-setup": [
    "Логер налаштовують кількома окремими кроками: отримати його за іменем, задати рівень, створити обробник <code>StreamHandler</code> з потоком, дати обробнику форматер із рядком формату й додати обробник до логера.",
    "Ще вимкніть <code>propagate</code>, щоб повідомлення не дублювалися в кореневому логері. Рівень <code>INFO</code> відкидає <code>DEBUG</code>: повідомлення нижчого рівня просто не доходять до обробника.",
  ],
  "python-stdlib-modules": [
    "<code>PurePosixPath(рядок)</code> розбирає шлях на частини, доступні як атрибути: <code>name</code>, <code>stem</code> (ім'я без останнього розширення), <code>suffix</code> і <code>parent</code>.",
    "<code>parent</code> це шлях, тож перетворіть його на рядок через <code>str</code>. Для <code>argparse</code> створіть <code>ArgumentParser</code> і додайте аргументи через <code>add_argument</code>: позиційний пишуть без дефісів, необов'язковий із <code>--</code>.",
    "Для <code>--limit</code> вкажіть <code>type=int</code> і <code>default</code>, а <code>--verbose</code> це <code>action=\"store_true\"</code>. Наприкінці викличте <code>parse_args(argv)</code>.",
  ],
  "python-functools-tools": [
    "<code>reduce(функція, послідовність, початкове_значення)</code> згортає послідовність в одне значення: функція бере накопичений результат і наступний елемент. Для добутку початкове значення має бути 1.",
    "У <code>singledispatch</code> реалізацію обирають за типом першого аргументу: нову реєструють декоратором <code>@describe.register(тип)</code> над функцією (її ім'я неважливе, зазвичай <code>_</code>). <code>fib</code> це звичайна рекурсія, кеш уже навішаний декоратором <code>lru_cache</code>.",
  ],
  "python-report-format": [
    "<code>Template</code> підставляє значення замість імен із <code>$</code>. Метод <code>safe_substitute</code>, на відміну від <code>substitute</code>, не падає, коли значення для імені немає, а лишає це ім'я в тексті як є.",
    "<code>textwrap.shorten</code> скорочує текст до заданої ширини й додає заповнювач, який передають параметром <code>placeholder</code>.",
    "<code>textwrap.wrap</code> розбиває текст на список рядків заданої ширини. Ширину передавайте іменованим аргументом <code>width</code>.",
  ],
};
