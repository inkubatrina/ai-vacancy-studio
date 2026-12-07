import { buildUserPrompt, SYSTEM_PROMPT } from "../prompt";
import type { Brief, Vacancy } from "../types";
import { coerceVacancy, extractJson } from "./coerce";
import { ProviderError } from "./errors";

export function ollamaConfig(): { baseUrl: string; model: string } {
  return {
    baseUrl: (process.env.OLLAMA_BASE_URL?.trim() || "http://localhost:11434").replace(/\/$/, ""),
    model: process.env.OLLAMA_MODEL?.trim() || "llama3.1",
  };
}

export async function generateWithOllama(brief: Brief): Promise<Vacancy> {
  const { baseUrl, model } = ollamaConfig();

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        options: { temperature: 0.7 },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(brief) },
        ],
      }),
      signal: AbortSignal.timeout(120_000),
    });
  } catch {
    throw new ProviderError(
      "Ollama недоступна. Запустите `ollama serve` и убедитесь, что модель скачана.",
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new ProviderError(
      `Ollama вернула HTTP ${response.status}.`,
      detail.slice(0, 300) || undefined,
    );
  }

  const payload = (await response.json()) as { message?: { content?: string } };
  const vacancy = coerceVacancy(extractJson(payload.message?.content ?? ""));

  if (!vacancy) {
    throw new ProviderError("Модель вернула ответ не по схеме. Попробуйте ещё раз или демо-движок.");
  }
  return vacancy;
}
