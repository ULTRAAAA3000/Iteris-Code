// Підказки до завдань глави 8 курсу Go: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_08: Record<string, readonly string[]> = {
  "go-strings-report": [
    "<code>strings.Fields</code> розбиває за будь-якими пробілами, а <code>strings.Join</code> з'єднує слова дефісом.",
    "<code>strings.Cut</code> повертає частину до роздільника, частину після нього й прапорець, чи роздільник знайдено.",
    "Звіт будуйте в <code>strings.Builder</code>.",
  ],
  "go-bufio-stats": [
    "<code>scanner.Scan()</code> повертає <code>true</code>, поки є рядки, а <code>scanner.Text()</code> віддає поточний.",
    "Слова в рядку рахуйте як довжину результату <code>strings.Fields</code>.",
    "<code>bufio.Writer</code> тримає дані в буфері, доки не викликано <code>Flush</code>.",
  ],
  "go-time-deadline": [
    "Шаблон часу в Go — це зразкова дата <code>2006-01-02</code>, а не літери на кшталт YYYY.",
    "Різницю моментів дає <code>Sub</code>, а в отриманого проміжку є метод <code>Hours()</code>.",
    "Для дедлайна додайте <code>time.Duration(h) * time.Hour</code> і викличте <code>Format</code> із потрібним шаблоном.",
  ],
  "go-math-toolkit": [
    "Щоб округлити до <code>places</code> знаків, помножте на десять у відповідному степені, округліть і поділіть назад.",
    "Кидок кубика — це <code>r.Intn(6) + 1</code>, бо <code>Intn(6)</code> дає числа від 0 до 5.",
  ],
  "go-json-product": [
    "Тег має вигляд <code>json:\"ім'я,omitempty\"</code>, а <code>json:\"-\"</code> повністю виключає поле.",
    "<code>json.Unmarshal</code> змінює значення, тож приймає вказівник: передайте адресу змінної.",
  ],
  "go-json-role": [
    "Для власного формату оголосіть методи <code>MarshalJSON</code> і <code>UnmarshalJSON</code> на типі <code>Role</code>. У першому поверніть <code>json.Marshal</code> від слова.",
    "У другому спершу розберіть дані в рядок. <code>DisallowUnknownFields</code> викликається на декодері перед <code>Decode</code>.",
  ],
  "go-regexp-log": [
    "<code>regexp.MustCompile</code> викликайте один раз на рівні пакета. Іменована група пишеться як <code>(?P&lt;level&gt;...)</code>.",
    "Номер групи за ім'ям дає <code>re.SubexpIndex(\"level\")</code>, а значення беріть з результату <code>FindStringSubmatch</code>. Для чисел підійде клас <code>\\d</code> із квантифікатором.",
  ],
  "go-template-invoice": [
    "Усередині <code>{{range .Items}}</code> поточний елемент доступний як <code>.</code>, а його поля й методи як <code>.Name</code>, <code>.Line</code>.",
    "Власні функції додають через <code>Funcs(template.FuncMap{...})</code> <b>до</b> <code>Parse</code>.",
    "Результат виконання шаблону пишіть у <code>strings.Builder</code> або буфер.",
  ],
  "go-slog-audit": [
    "<code>slog.NewTextHandler</code> приймає <code>*slog.HandlerOptions</code> з полями <code>Level</code> і <code>ReplaceAttr</code>.",
    "Функція <code>ReplaceAttr</code> отримує групи та атрибут: якщо ключ — <code>slog.TimeKey</code> і груп немає, поверніть порожній <code>slog.Attr{}</code>.",
    "Атрибути в записі йдуть парами «ключ, значення».",
  ],
  "go-cli-args": [
    "<code>fs.Int</code>, <code>fs.String</code> і <code>fs.Bool</code> створюють прапорці й повертають вказівники на значення.",
    "Щоб набір прапорців нічого не друкував, задайте йому <code>SetOutput(io.Discard)</code>.",
    "Для шляхів корисні <code>filepath.Ext</code>, <code>strings.TrimSuffix</code> і <code>filepath.Join</code>.",
  ],
  "go-fs-report": [
    "Функція, яку приймає <code>fs.WalkDir</code>, викликається для кожного запису: <code>d.IsDir()</code> відрізняє теки, а повернення <code>fs.SkipDir</code> пропускає всю теку.",
    "Розширення дає <code>path.Ext</code> (у <code>fs.FS</code> шляхи з прямими слешами).",
    "<code>fs.Sub</code> повертає файлову систему лише для піддерева.",
  ],
  "go-unicode-text": [
    "Працюйте з рунами: <code>[]rune(s)</code> дає слайс символів, який можна обрізати чи розвернути й знову перетворити на рядок.",
    "Для першої літери <code>utf8.DecodeRuneInString</code> повертає руну та її розмір у байтах, тож решту рядка беріть за цим розміром.",
  ],
};
