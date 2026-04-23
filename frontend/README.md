Fullstack Todo App

Приложение для управления задачами с синхронизацией между клиентом и сервером

Области хранения данных:

- Бэкенд (Node.js/Express): in-memory массив задач (позже легко заменяется на JSON/PostgreSQL без изменения контракта)
- API-слой (RTK Query): клиентский кэш запросов, управление тегами, обработка мутаций и сетевых состояний
- Redux Store: единое хранилище состояния фронтенда (кэш RTK Query + локальные UI-селекторы)

Сущности приложения:

- Задача (Todo): Бэкенд (CRUD-хранилище), API (маршруты /api/todos), Стор (кэш todosApi + реактивный рендер)
- Фильтр & Статистика: Только клиент (вычисляются на лету через useMemo, не сохраняются в сторе или БД)
- Конфигурация окружения: Порт сервера, CORS-правила, baseUrl API (хранятся в константах/env)

Логическая схема хранения (Бэкенд / In-Memory):

- задачи - todos: id (UUID v4) / text (string) / completed (boolean) / createdAt (ISO timestamp)

Схема состояния на Бэкенде (API-процесс):

- todos: Todo[] — массив объектов, живёт в памяти процесса Node.js до перезапуска
- request validation — проверка text.trim().length > 0, валидация существования id при PATCH/DELETE
- response format — стандартизированный JSON: Todo, { error: string }, { success: true }, HTTP-коды 200/201/400/404

Схема для Redux стора (на клиенте):

- todosApi (RTK Query cache):
    - getTodos: Todo[] (автоматический фетч при монтировании, тег ["Todos"])
    - addTodo, updateTodo, deleteTodo: мутации с invalidatesTags: ["Todos"] (мгновенная инвалидация кэша)
- uiState (локальное состояние компонентов):
    - filter: 'all' | 'active' | 'completed'
    - stats: { total: number, active: number, completed: number } (производное значение)
- Принцип работы: Фильтры и статистика не дублируются в сторе. Они являются derived state и вычисляются напрямую из data RTK Query через useMemo при каждом рендере. Это исключает рассинхрон и упрощает поддержку.
