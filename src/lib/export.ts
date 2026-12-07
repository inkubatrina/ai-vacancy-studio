import type { Brief, Vacancy } from "./types";

function bullets(items: string[]): string {
  return items.map((item) => `• ${item}`).join("\n");
}

function hhHeader(vacancy: Vacancy, brief: Brief): string {
  const lines = [`Название вакансии: ${vacancy.title}`];
  if (brief.salaryFrom || brief.salaryTo) {
    const from = brief.salaryFrom ? `от ${brief.salaryFrom} ₽` : "";
    const to = brief.salaryTo ? `до ${brief.salaryTo} ₽` : "";
    lines.push(`Зарплата: ${[from, to].filter(Boolean).join(" — ")} на руки`);
  }
  lines.push(`Формат: ${brief.format === "remote" ? "удалённо" : brief.format === "hybrid" ? "гибрид" : "в офисе"}`);
  return lines.join("\n");
}

/** Описание для поля «Описание вакансии» на hh.ru (без служебных блоков). */
export function toHhDescription(vacancy: Vacancy): string {
  return [
    "О вакансии",
    vacancy.summary,
    "",
    "Обязанности",
    bullets(vacancy.responsibilities),
    "",
    "Требования",
    bullets(vacancy.requirements),
    "",
    "Будет плюсом",
    bullets(vacancy.niceToHave),
    "",
    "Условия",
    bullets(vacancy.conditions),
  ].join("\n");
}

/** Навыки для поля «Ключевые навыки» на hh.ru (через запятую). */
export function toHhSkills(vacancy: Vacancy): string {
  return vacancy.stack.join(", ");
}

/** Полный текст вакансии — удобно скопировать одним куском. */
export function toHhText(vacancy: Vacancy, brief: Brief): string {
  return [
    hhHeader(vacancy, brief),
    "",
    toHhDescription(vacancy),
    "",
    "Ключевые навыки",
    toHhSkills(vacancy),
    "",
    "Вопросы на интервью",
    bullets(vacancy.interviewQuestions),
  ].join("\n");
}

/** Полный Markdown-файл вакансии. */
export function toMarkdown(vacancy: Vacancy, brief: Brief): string {
  return [
    `# ${vacancy.title}`,
    "",
    `**Компания:** ${brief.company}`,
    `**Грейд:** ${brief.grade}`,
    `**Формат:** ${brief.format}`,
    brief.location ? `**Локация:** ${brief.location}` : "",
    "",
    "## О вакансии",
    "",
    vacancy.summary,
    "",
    "## Обязанности",
    "",
    ...vacancy.responsibilities.map((item) => `- ${item}`),
    "",
    "## Требования",
    "",
    ...vacancy.requirements.map((item) => `- ${item}`),
    "",
    "## Будет плюсом",
    "",
    ...vacancy.niceToHave.map((item) => `- ${item}`),
    "",
    "## Условия",
    "",
    ...vacancy.conditions.map((item) => `- ${item}`),
    "",
    "## Ключевые навыки",
    "",
    vacancy.stack.map((item) => `\`${item}\``).join(" "),
    "",
    "## Вопросы на интервью",
    "",
    ...vacancy.interviewQuestions.map((item) => `- ${item}`),
    "",
  ]
    .filter((line) => line !== undefined)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

/** JSON-представление — удобно для API и автотестов. */
export function toJson(vacancy: Vacancy, brief: Brief): string {
  return JSON.stringify({ brief, vacancy }, null, 2);
}

export function slugify(value: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
    и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
    с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch",
    ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return (
    value
      .toLowerCase()
      .split("")
      .map((char) => map[char] ?? char)
      .join("")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "vacancy"
  );
}
