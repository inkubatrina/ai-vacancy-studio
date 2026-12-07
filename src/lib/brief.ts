import {
  FORMATS,
  GRADES,
  TONES,
  type Brief,
  type Grade,
  type Tone,
  type WorkFormat,
} from "./types";

export const emptyBrief: Brief = {
  role: "",
  company: "",
  grade: "middle",
  format: "remote",
  location: "Москва",
  salaryFrom: "",
  salaryTo: "",
  skills: [],
  tone: "friendly",
  notes: "",
};

export const sampleBrief: Brief = {
  role: "ML-инженер",
  company: "Северный Ветер",
  grade: "middle",
  format: "hybrid",
  location: "Москва",
  salaryFrom: "220 000",
  salaryTo: "320 000",
  skills: ["Python", "PyTorch", "MLOps", "NLP", "SQL"],
  tone: "friendly",
  notes: "Продукт — поиск по внутренней базе знаний, команда из 5 человек.",
};

export type BriefParseResult =
  | { ok: true; brief: Brief }
  | { ok: false; error: string };

function clampString(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** Разбирает и нормализует входные данные формы. */
export function parseBrief(input: unknown): BriefParseResult {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "Ожидался объект с параметрами вакансии." };
  }

  const raw = input as Record<string, unknown>;
  const role = clampString(raw.role, 80);

  if (role.length < 2) {
    return { ok: false, error: "Укажите название роли (минимум 2 символа)." };
  }

  const rawSkills = Array.isArray(raw.skills) ? raw.skills : [];
  const skills = Array.from(
    new Set(
      rawSkills
        .map((skill) => clampString(skill, 24))
        .filter((skill) => skill.length > 0),
    ),
  ).slice(0, 12);

  const salaryFrom = clampString(raw.salaryFrom, 20).replace(/[^\d\s]/g, "").trim();
  const salaryTo = clampString(raw.salaryTo, 20).replace(/[^\d\s]/g, "").trim();

  const brief: Brief = {
    role,
    company: clampString(raw.company, 80) || "Наша компания",
    grade: oneOf<Grade>(raw.grade, GRADES, "middle"),
    format: oneOf<WorkFormat>(raw.format, FORMATS, "remote"),
    location: clampString(raw.location, 60),
    salaryFrom,
    salaryTo,
    skills,
    tone: oneOf<Tone>(raw.tone, TONES, "friendly"),
    notes: clampString(raw.notes, 400),
  };

  return { ok: true, brief };
}
