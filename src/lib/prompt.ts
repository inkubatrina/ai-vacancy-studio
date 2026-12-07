import type { Brief } from "./types";

export const SYSTEM_PROMPT = `Ты — опытный HR-редактор и технический рекрутер.
Твоя задача — написать честную, конкретную и привлекательную вакансию на русском языке
для размещения на hh.ru. Без воды, канцелярита и дискриминационных формулировок
(возраст, пол, семейное положение, «молодой коллектив», «стрессоустойчивость»).

Верни ТОЛЬКО валидный JSON без markdown-обёртки и комментариев, строго по схеме:
{
  "title": "строка, роль + грейд",
  "summary": "абзац о роли и продукте, 2–4 предложения",
  "responsibilities": ["3–7 пунктов"],
  "requirements": ["3–6 пунктов"],
  "niceToHave": ["2–5 пунктов"],
  "conditions": ["3–6 пунктов, включая формат работы и вилку, если она дана"],
  "stack": ["ключевые навыки для фильтра hh.ru, 4–12 штук"],
  "interviewQuestions": ["4–6 вопросов"]
}`;

export function buildUserPrompt(brief: Brief): string {
  const salary =
    brief.salaryFrom || brief.salaryTo
      ? `${brief.salaryFrom ? `от ${brief.salaryFrom} ₽` : ""}${brief.salaryTo ? ` до ${brief.salaryTo} ₽` : ""}`.trim()
      : "не указана";

  return JSON.stringify(
    {
      роль: brief.role,
      компания: brief.company,
      грейд: brief.grade,
      формат: brief.format,
      локация: brief.location || "не указана",
      зарплата: salary,
      навыки: brief.skills,
      тон: brief.tone,
      заметки: brief.notes || "—",
    },
    null,
    2,
  );
}
