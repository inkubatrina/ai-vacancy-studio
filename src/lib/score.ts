import type { Brief, Vacancy } from "./types";

export type CheckStatus = "pass" | "warn" | "fail";

export interface ScoreCheck {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  weight: number;
}

export interface VacancyScore {
  total: number;
  grade: "A" | "B" | "C" | "D";
  checks: ScoreCheck[];
}

const CLICHES = [
  "молодой коллектив",
  "стрессоустойчив",
  "без вредных привычек",
  "возраст до",
  "только мужчина",
  "только женщина",
  "девушка",
];

function collectText(vacancy: Vacancy): string {
  return [
    vacancy.title,
    vacancy.summary,
    ...vacancy.responsibilities,
    ...vacancy.requirements,
    ...vacancy.niceToHave,
    ...vacancy.conditions,
    ...vacancy.interviewQuestions,
  ]
    .join(" ")
    .toLowerCase();
}

/**
 * Локальный чекер качества вакансии — без ИИ и без сети.
 * Оценивает структуру и типичные проблемы объявлений на hh.ru.
 */
export function scoreVacancy(vacancy: Vacancy, brief: Brief): VacancyScore {
  const text = collectText(vacancy);
  const hasSalary = Boolean(brief.salaryFrom || brief.salaryTo);
  const foundCliches = CLICHES.filter((cliche) => text.includes(cliche));

  const checks: ScoreCheck[] = [
    {
      id: "title",
      label: "Конкретный заголовок",
      weight: 15,
      status: vacancy.title.trim().length >= 6 ? "pass" : "fail",
      detail:
        vacancy.title.trim().length >= 6
          ? "В заголовке понятна роль и грейд."
          : "Заголовок слишком короткий — добавьте роль и грейд.",
    },
    {
      id: "salary",
      label: "Указана вилка",
      weight: 15,
      status: hasSalary ? "pass" : "warn",
      detail: hasSalary
        ? "Кандидату видно, на что ориентироваться."
        : "Без вилки часть кандидатов не откроет вакансию.",
    },
    {
      id: "responsibilities",
      label: "Обязанности раскрыты",
      weight: 15,
      status: vacancy.responsibilities.length >= 3 ? "pass" : "fail",
      detail: `${vacancy.responsibilities.length} пункт(ов) обязанностей.`,
    },
    {
      id: "requirements",
      label: "Требований по делу",
      weight: 15,
      status:
        vacancy.requirements.length >= 3 && vacancy.requirements.length <= 8
          ? "pass"
          : "warn",
      detail:
        vacancy.requirements.length > 8
          ? "Слишком длинный список требований — оставьте только критичное."
          : `${vacancy.requirements.length} пункт(ов) требований.`,
    },
    {
      id: "stack",
      label: "Ключевые навыки заполнены",
      weight: 10,
      status: vacancy.stack.length >= 4 ? "pass" : "warn",
      detail: `${vacancy.stack.length} навык(ов) для фильтра на hh.ru.`,
    },
    {
      id: "conditions",
      label: "Понятные условия",
      weight: 15,
      status: vacancy.conditions.length >= 3 ? "pass" : "fail",
      detail: `${vacancy.conditions.length} пункт(ов) условий.`,
    },
    {
      id: "clichés",
      label: "Без дискриминационных штампов",
      weight: 15,
      status: foundCliches.length === 0 ? "pass" : "fail",
      detail:
        foundCliches.length === 0
          ? "Стоп-слов и дискриминационных формулировок не найдено."
          : `Уберите формулировки: ${foundCliches.join(", ")}.`,
    },
  ];

  const total = checks.reduce(
    (sum, check) => sum + (check.status === "pass" ? check.weight : 0),
    0,
  );

  const grade: VacancyScore["grade"] =
    total >= 90 ? "A" : total >= 70 ? "B" : total >= 50 ? "C" : "D";

  return { total, grade, checks };
}
