<div align="center">

# ✨ AI Vacancy Studio

**Генератор вакансий с ИИ и локальный чекер качества — для hh.ru и не только.**

[**▶ Живое демо**](https://ai-vacancy-studio.vercel.app) · работает без ключей, в демо-режиме

[![CI](https://github.com/inkubatrina/ai-vacancy-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/inkubatrina/ai-vacancy-studio/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)

Описываете роль в нескольких полях — получаете готовую вакансию:
описание, обязанности, требования, условия, ключевые навыки и вопросы для интервью.
Плюс оценка качества текста по 7 эвристикам.

</div>

![Скриншот приложения](docs/screenshot.png)

## Возможности

- **Бриф → вакансия за пару секунд.** Роль, грейд, формат, вилка и навыки превращаются в структурированный текст.
- **Три движка за одним интерфейсом.** Локальный демо-генератор, OpenAI и Ollama. Демо-режим работает без ключей и без интернета — проект запускается «из коробки».
- **Экспорт под hh.ru.** Отдельно название, описание и ключевые навыки — три поля, три вставки в форму.
- **Markdown и JSON.** Скачивание `.md` одной кнопкой, JSON — для интеграций.
- **Чекер качества.** 0–100 баллов: структура, вилка, длина требований, ключевые навыки и дискриминационные штампы. Полностью локально, без обращения к ИИ.
- **Типизировано и покрыто тестами.** Строгий TypeScript, 28 тестов, линт и CI на каждый push.

## Быстрый старт

```bash
git clone https://github.com/inkubatrina/ai-vacancy-studio.git
cd ai-vacancy-studio
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000) — приложение сразу работает в **демо-режиме**, ключи не нужны.

```bash
npm run build   # production-сборка
npm start       # запуск собранного приложения
npm test        # тесты (vitest)
npm run lint    # eslint
npm run typecheck
```

## Подключение ИИ

Скопируйте `.env.example` в `.env.local` и задайте нужные переменные.

| Переменная | По умолчанию | Назначение |
| --- | --- | --- |
| `AI_PROVIDER` | `auto` | `auto` / `demo` / `openai` / `ollama` |
| `OPENAI_API_KEY` | — | включает OpenAI в режиме `auto` |
| `OPENAI_MODEL` | `gpt-4o-mini` | модель OpenAI |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | свой OpenAI-совместимый прокси |
| `OLLAMA_BASE_URL` | — | включает Ollama в режиме `auto` |
| `OLLAMA_MODEL` | `llama3.1` | локальная модель |

Порядок выбора в режиме `auto`: **OpenAI → Ollama → демо**. Если внешний провайдер падает, интерфейс предлагает сгенерировать вакансию в демо-режиме — приложение не оставляет пользователя с пустым экраном.

<details>
<summary>Локальная модель через Ollama</summary>

```bash
ollama pull llama3.1
ollama serve
```

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1
```
</details>

## API

### `POST /api/generate`

```bash
curl -X POST http://localhost:3000/api/generate \
  -H 'Content-Type: application/json' \
  -d '{
    "brief": {
      "role": "ML-инженер",
      "company": "Северный Ветер",
      "grade": "middle",
      "format": "hybrid",
      "location": "Москва",
      "salaryFrom": "220 000",
      "salaryTo": "320 000",
      "skills": ["Python", "PyTorch", "MLOps"],
      "tone": "friendly"
    },
    "provider": "auto"
  }'
```

Ответ:

```json
{
  "vacancy": {
    "title": "ML-инженер (Middle)",
    "summary": "…",
    "responsibilities": ["…"],
    "requirements": ["…"],
    "niceToHave": ["…"],
    "conditions": ["…"],
    "stack": ["Python", "PyTorch", "MLOps", "Git"],
    "interviewQuestions": ["…"]
  },
  "provider": { "id": "demo", "remote": false },
  "elapsedMs": 2
}
```

### `GET /api/config`

Возвращает выбранный по умолчанию движок и список доступных:

```json
{ "defaultProvider": "demo", "available": ["demo"] }
```

## Как это устроено

```
Браузер ── POST /api/generate ──▶ resolveProvider()
                                   │
                 ┌─────────────────┼──────────────────┐
                 ▼                 ▼                  ▼
             demo (шаблоны)   OpenAI (fetch)     Ollama (fetch)
                 │                 │                  │
                 └──────────▶ Vacancy ◀───────────────┘
                                │
                     ┌──────────┴───────────┐
                     ▼                      ▼
              scoreVacancy()          export (hh / md)
```

- **Единый контракт.** Все движки возвращают один тип `Vacancy`. Ответ модели проверяется и нормализуется (`coerceVacancy`), поэтому «сырой» JSON от LLM не ломает UI.
- **Промпт и JSON-режим.** OpenAI вызывается с `response_format: json_object`, Ollama — с `format: "json"`; на случай markdown-обёрток есть устойчивый парсер.
- **Демо-генератор.** Детерминированный шаблонный движок: один и тот же бриф даёт один и тот же текст (удобно для тестов и скриншотов).
- **Чекер.** Чистые функции без сети: 7 проверок с весами, сумма 100.

## Структура проекта

```
src/
├── app/
│   ├── page.tsx              # страница-оболочка
│   ├── layout.tsx            # шрифты, метаданные, тема
│   ├── globals.css           # дизайн-токены и компонентные классы
│   └── api/
│       ├── generate/route.ts # POST: бриф → вакансия
│       └── config/route.ts   # GET: какой движок доступен
├── components/
│   ├── studio.tsx            # состояние, запросы, компоновка
│   ├── brief-form.tsx        # форма брифа
│   ├── vacancy-view.tsx      # карточка / hh.ru / markdown
│   ├── score-panel.tsx       # визуализация чекера
│   └── …
└── lib/
    ├── types.ts              # доменные типы и константы
    ├── brief.ts              # валидация и нормализация ввода
    ├── generate-demo.ts      # демо-движок
    ├── score.ts              # эвристики качества
    ├── export.ts             # hh.ru / markdown / json
    └── providers/            # openai, ollama, coerce, выбор движка
```

## Что можно улучшить

- [ ] История сгенерированных вакансий (SQLite / Prisma)
- [ ] Генерация вопросов под конкретное резюме
- [ ] Сравнение двух вариантов текста (A/B)
- [ ] Публичный деплой с демо-лимитами
- [ ] Экспорт в PDF

## Лицензия

[MIT](LICENSE) © 2026 inkubatrina
