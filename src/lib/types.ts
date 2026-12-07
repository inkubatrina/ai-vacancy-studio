export type Grade = "junior" | "middle" | "senior" | "lead";

export type WorkFormat = "remote" | "hybrid" | "office";

export type Tone = "friendly" | "formal" | "startup";

/** Что пользователь вводит в форме. */
export interface Brief {
  role: string;
  company: string;
  grade: Grade;
  format: WorkFormat;
  location: string;
  salaryFrom?: string;
  salaryTo?: string;
  skills: string[];
  tone: Tone;
  notes?: string;
}

/** Готовая вакансия — единый формат для всех движков. */
export interface Vacancy {
  title: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  conditions: string[];
  stack: string[];
  interviewQuestions: string[];
}

export type ProviderId = "demo" | "openai" | "ollama";

export interface ProviderInfo {
  id: ProviderId;
  model?: string;
  /** true, если для работы нужен внешний сервис. */
  remote: boolean;
}

export interface GenerateResponse {
  vacancy: Vacancy;
  provider: ProviderInfo;
  elapsedMs: number;
}

export interface ApiError {
  error: string;
  hint?: string;
}

export const GRADES: readonly Grade[] = ["junior", "middle", "senior", "lead"];
export const FORMATS: readonly WorkFormat[] = ["remote", "hybrid", "office"];
export const TONES: readonly Tone[] = ["friendly", "formal", "startup"];
export const PROVIDERS: readonly ProviderId[] = ["demo", "openai", "ollama"];
