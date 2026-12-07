import type { Brief, Grade, Tone, Vacancy, WorkFormat } from "./types";

const GRADE_LABEL: Record<Grade, string> = {
  junior: "Junior",
  middle: "Middle",
  senior: "Senior",
  lead: "Lead",
};

const GRADE_YEARS: Record<Grade, string> = {
  junior: "от 0 до 1 года",
  middle: "от 2 лет",
  senior: "от 4 лет",
  lead: "от 6 лет",
};

const FORMAT_LABEL: Record<WorkFormat, string> = {
  remote: "удалённо",
  hybrid: "гибрид",
  office: "в офисе",
};

const SUMMARY_BY_GRADE: Record<Grade, string> = {
  junior:
    "Это стартовая роль для тех, кто уже освоил базу и хочет расти на реальных задачах: рядом будет наставник, а задачи — посильные и понятные.",
  middle:
    "Ждём человека с уверенным практическим опытом: задачи сразу боевые, но с поддержкой команды и понятными процессами.",
  senior:
    "Нужен специалист, который самостоятельно доводит задачи до результата и влияет на технические решения, а не просто закрывает тикеты.",
  lead:
    "Роль предполагает техническое лидерство: планирование, менторство и ответственность за результат целого направления.",
};

const CLOSING_BY_TONE: Record<Tone, string> = {
  friendly: "Если откликается — оставляйте отклик, обсудим детали без лишних этапов.",
  formal: "Приглашаем к отклику кандидатов, которым близко описание выше.",
  startup: "Понравилось? Пишите — созвонимся на 20 минут и всё обсудим.",
};

/** Стабильный хеш: одинаковый бриф даёт одинаковую вакансию. */
function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createPicker(seed: number) {
  let state = seed || 1;
  return function pick<T>(items: readonly T[]): T {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return items[state % items.length];
  };
}

function salaryLine(brief: Brief): string | null {
  const from = brief.salaryFrom?.trim();
  const to = brief.salaryTo?.trim();
  if (!from && !to) return null;
  if (from && to) {
    return `Зарплата: от ${from} ₽ до ${to} ₽ на руки. Финализируем цифру по итогам интервью.`;
  }
  if (from) return `Зарплата: от ${from} ₽ на руки, верхнюю границу обсудим индивидуально.`;
  return `Зарплата: до ${to} ₽ на руки, точная сумма — по итогам интервью.`;
}

function formatLine(brief: Brief): string {
  const cities = brief.location ? ` Локация: ${brief.location}.` : "";
  switch (brief.format) {
    case "remote":
      return `Удалённый формат, можно из любого города.${cities}`;
    case "hybrid":
      return `Гибрид: 2–3 дня в офисе, остальное — удалённо.${cities}`;
    default:
      return `Работа в офисе с современным оборудованием.${cities}`;
  }
}

function focusOf(brief: Brief): string {
  const skills = brief.skills.slice(0, 3);
  return skills.length > 0 ? skills.join(", ") : "основной стек роли";
}

function buildResponsibilities(brief: Brief, pick: <T>(items: readonly T[]) => T): string[] {
  const focus = focusOf(brief);
  const pool = [
    `Разрабатывать и развивать решения на стеке: ${focus}.`,
    "Участвовать в проектировании архитектуры и обсуждении технических решений.",
    "Писать поддерживаемый код: тесты, код-ревью, документация.",
    "Работать в связке с продуктом и смежными командами.",
    "Следить за качеством и стабильностью решения в продакшене.",
  ];

  if (brief.grade === "senior" || brief.grade === "lead") {
    pool.push("Помогать команде расти: менторство, внутренние доклады, база знаний.");
  }
  if (brief.grade === "lead") {
    pool.push("Планировать развитие направления и распределять задачи между инженерами.");
  }

  const extra = pick([
    "Участвовать в планировании спринтов и оценке задач.",
    "Предлагать улучшения процессов, а не только кода.",
  ]);

  return [...pool.slice(0, 4), extra];
}

function buildRequirements(brief: Brief): string[] {
  const mainSkills = brief.skills.slice(0, 3);
  const patterns =
    brief.grade === "junior"
      ? [
          (skill: string) => `Базовые знания ${skill}.`,
          (skill: string) => `Учебные или пет-проекты с ${skill}.`,
          (skill: string) => `Понимание основ работы с ${skill}.`,
        ]
      : [
          (skill: string) => `Уверенный опыт работы с ${skill}.`,
          (skill: string) => `Практика с ${skill} на реальных задачах.`,
          (skill: string) => `${skill} — в ежедневном рабочем процессе.`,
        ];

  const items = mainSkills.map((skill, index) => patterns[index % patterns.length](skill));

  if (items.length === 0) {
    items.push("Практический опыт в профессии и подтверждённые рабочие проекты.");
  }

  items.push(`Опыт в профессии: ${GRADE_YEARS[brief.grade]}.`);
  items.push("Умение аргументировать решения и договариваться с командой.");

  return items.slice(0, 5);
}

function buildConditions(brief: Brief): string[] {
  const conditions = [formatLine(brief)];

  const salary = salaryLine(brief);
  if (salary) conditions.push(salary);

  conditions.push("Оформление по ТК РФ с первого дня.");
  conditions.push("Гибкое начало рабочего дня и оплачиваемый отпуск 28 дней.");
  conditions.push("Бюджет на обучение, конференции и профессиональную литературу.");

  if (brief.format !== "office") {
    conditions.push("Компенсация домашнего интернета и техника на выбор.");
  }

  conditions.push(CLOSING_BY_TONE[brief.tone]);

  return conditions;
}

function buildInterviewQuestions(brief: Brief): string[] {
  const primary = brief.skills[0] ?? "вашем основном инструменте";
  const questions = [
    `Расскажите о самом сложном проекте, где вы работали с ${primary}.`,
    "Как вы проверяете качество результата перед сдачей?",
    "Как действуете, когда задача сформулирована размыто?",
  ];

  if (brief.grade === "senior" || brief.grade === "lead") {
    questions.push("Как принимаете архитектурные решения при неполных требованиях?");
  } else {
    questions.push("Чему вы научились за последний год и как это применили?");
  }

  return questions;
}

function buildStack(brief: Brief): string[] {
  const stack = [...brief.skills];
  if (!stack.some((item) => item.toLowerCase() === "git")) stack.push("Git");
  return stack.slice(0, 12);
}

/**
 * Демо-движок: собирает вакансию по шаблонам, без обращения к внешним API.
 * Нужен, чтобы проект работал «из коробки» и в CI без ключей.
 */
export function generateDemoBrief(brief: Brief): Vacancy {
  const pick = createPicker(hashString(`${brief.role}|${brief.grade}|${brief.tone}|${brief.skills.join(",")}`));

  const intro = pick([
    `«${brief.company}» в поиске специалиста на позицию «${brief.role}».`,
    `«${brief.company}» открывает позицию «${brief.role}» и ищет человека в команду.`,
    `Команда «${brief.company}» усиливается специалистом на роль «${brief.role}».`,
  ]);

  const summary = [
    intro,
    SUMMARY_BY_GRADE[brief.grade],
    `Основной фокус — ${focusOf(brief)}.`,
    `Формат — ${FORMAT_LABEL[brief.format]}.`,
  ].join(" ");

  const notes = brief.notes ? ` ${brief.notes}` : "";

  return {
    title: `${brief.role} (${GRADE_LABEL[brief.grade]})`,
    summary: `${summary}${notes}`.trim(),
    responsibilities: buildResponsibilities(brief, pick),
    requirements: buildRequirements(brief),
    niceToHave: [
      "Пет-проекты или вклад в open source — покажите, что вам интересно.",
      "Английский на уровне чтения технической документации.",
      "Опыт работы в продуктовой команде.",
    ],
    conditions: buildConditions(brief),
    stack: buildStack(brief),
    interviewQuestions: buildInterviewQuestions(brief),
  };
}
