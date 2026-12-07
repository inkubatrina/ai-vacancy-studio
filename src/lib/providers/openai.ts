import { buildUserPrompt, SYSTEM_PROMPT } from "../prompt";
import type { Brief, Vacancy } from "../types";
import { coerceVacancy, extractJson } from "./coerce";
import { ProviderError } from "./errors";

const DEFAULT_MODEL = "gpt-4o-mini";

export function openaiModel(): string {
  return process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
}

export async function generateWithOpenAI(brief: Brief): Promise<Vacancy> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new ProviderError("OPENAI_API_KEY не задан.");

  const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = openaiModel();

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(brief) },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    throw new ProviderError("Не удалось связаться с OpenAI. Проверьте сеть или переключитесь на демо-движок.");
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new ProviderError(
      `OpenAI вернул HTTP ${response.status}.`,
      detail.slice(0, 300) || undefined,
    );
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content ?? "";
  const vacancy = coerceVacancy(extractJson(content));

  if (!vacancy) {
    throw new ProviderError("Модель вернула ответ не по схеме. Попробуйте ещё раз или демо-движок.");
  }
  return vacancy;
}
