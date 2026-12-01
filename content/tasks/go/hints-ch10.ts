// Підказки до завдань глави 10 курсу Go: показуються згорнутими й відкриваються за кліком. Тут лише напрямок думки, без готового рішення.
export const HINTS_10: Record<string, readonly string[]> = {
  "go-get-task-handler": [
    "Метод запиту лежить у <code>r.Method</code>, параметр — у <code>r.URL.Query().Get(\"id\")</code>.",
    "Заголовок відповіді ставте до запису тіла (<code>w.Header().Set(...)</code>), а саме тіло для JSON пишіть через <code>json.NewEncoder(w).Encode(...)</code>.",
  ],
  "go-httptest-table": [
    "<code>httptest.NewRecorder()</code> збирає відповідь у пам'яті: статус у полі <code>Code</code>, тіло в <code>Body</code>.",
    "Передайте записник і запит обробнику (залежно від типу <code>h</code> це <code>h.ServeHTTP(rec, req)</code> або <code>h(rec, req)</code>) і поверніть записник.",
  ],
  "go-servemux-routes": [
    "Шаблон у <code>HandleFunc</code> має вигляд <code>\"GET /шлях\"</code>.",
    "Фрагмент <code>{id}</code> — змінна частина, яку читає <code>r.PathValue(\"id\")</code>; <code>{path...}</code> збирає решту шляху; <code>{$}</code> збігається лише з коренем.",
    "Літерал <code>/tasks/new</code> виграє в змінної, бо він конкретніший.",
  ],
  "go-json-crud": [
    "Декодер створюється як <code>json.NewDecoder(r.Body)</code>; якщо <code>Decode</code> повернув помилку, відповідайте 400. Статус виставляйте до запису тіла.",
    "Для видалення зі сховища знайдіть задачу за id і приберіть її (для мапи це <code>delete</code>, для слайса — <code>slices.Delete</code>).",
  ],
  "go-middleware-chain": [
    "Middleware — це функція, що приймає обробник і повертає новий. Усередині <code>next.ServeHTTP(w, r)</code> викликають лише тоді, коли запит дозволено.",
    "Для <code>auth</code> без ключа відповідайте помилкою й виходьте до виклику <code>next</code>. Обгортка <code>statusWriter</code> підміняє <code>w</code>, щоб перехопити код статусу.",
  ],
  "go-http-client-fake": [
    "Запит із контекстом створює <code>http.NewRequestWithContext(ctx, http.MethodGet, url, nil)</code>.",
    "Тіло відповіді закривайте завжди: <code>defer resp.Body.Close()</code> одразу після перевірки помилки <code>Do</code>. Статус перевіряйте до читання тіла.",
  ],
  "go-context-timeout": [
    "<code>context.WithTimeout</code> повертає похідний контекст і функцію <code>cancel</code>; <code>defer cancel()</code> звільняє ресурси.",
    "У <code>slowQuery</code> дві гілки <code>select</code>: таймер і <code>ctx.Done()</code>.",
    "Значення з контексту приводьте до рядка у формі comma-ok.",
  ],
  "go-graceful-shutdown": [
    "Сервер запустіть у горутині, а результат <code>ListenAndServe</code> надішліть у канал із буфером. Далі <code>select</code> чекає або на <code>ctx.Done()</code>, або на помилку.",
    "Для <code>Shutdown</code> потрібен <b>новий</b> контекст із тайм-аутом, бо головний уже скасовано. <code>http.ErrServerClosed</code> — це нормальна зупинка, а не помилка.",
  ],
};
