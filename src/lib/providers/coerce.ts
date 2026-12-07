import type { Vacancy } from "../types";

function stringArray(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, max);
}

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

/** Достаёт JSON даже если модель обернула его в ```json ... ``` или добавила текст. */
export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(candidate.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

/** Приводит ответ модели к строгому типу Vacancy. */
export function coerceVacancy(raw: unknown): Vacancy | null {
  if (typeof raw !== "object" || raw === null) return null;
  const data = raw as Record<string, unknown>;

  const title = clean(data.title, 120);
  const summary = clean(data.summary, 2000);
  if (!title || !summary) return null;

  const vacancy: Vacancy = {
    title,
    summary,
    responsibilities: stringArray(data.responsibilities, 10),
    requirements: stringArray(data.requirements, 10),
    niceToHave: stringArray(data.niceToHave, 10),
    conditions: stringArray(data.conditions, 10),
    stack: stringArray(data.stack, 16),
    interviewQuestions: stringArray(data.interviewQuestions, 10),
  };

  const hasSections =
    vacancy.responsibilities.length > 0 &&
    vacancy.requirements.length > 0 &&
    vacancy.conditions.length > 0;

  return hasSections ? vacancy : null;
}
