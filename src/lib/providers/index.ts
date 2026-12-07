import { generateDemoBrief } from "../generate-demo";
import type { Brief, ProviderId, ProviderInfo, Vacancy } from "../types";
import { ProviderError } from "./errors";
import { generateWithOllama, ollamaConfig } from "./ollama";
import { generateWithOpenAI, openaiModel } from "./openai";

export { ProviderError } from "./errors";

function envProvider(): ProviderId | "auto" {
  const value = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (value === "demo" || value === "openai" || value === "ollama") return value;
  return "auto";
}

/**
 * Выбирает движок: явный override → AI_PROVIDER → ключ OpenAI → Ollama → демо.
 * Демо-режим работает всегда и не требует интернета.
 */
export function resolveProvider(override?: ProviderId | "auto"): ProviderInfo {
  const requested = override && override !== "auto" ? override : envProvider();

  const openaiReady = Boolean(process.env.OPENAI_API_KEY?.trim());
  const ollamaReady = Boolean(process.env.OLLAMA_BASE_URL?.trim());

  if (requested === "openai" && !openaiReady) {
    throw new ProviderError("OPENAI_API_KEY не задан — движок OpenAI недоступен.");
  }
  if (requested === "openai") {
    return { id: "openai", model: openaiModel(), remote: true };
  }
  if (requested === "ollama") {
    return { id: "ollama", model: ollamaConfig().model, remote: true };
  }
  if (requested === "demo") {
    return { id: "demo", remote: false };
  }

  if (openaiReady) return { id: "openai", model: openaiModel(), remote: true };
  if (ollamaReady) return { id: "ollama", model: ollamaConfig().model, remote: true };
  return { id: "demo", remote: false };
}

export async function generateVacancy(provider: ProviderInfo, brief: Brief): Promise<Vacancy> {
  switch (provider.id) {
    case "openai":
      return generateWithOpenAI(brief);
    case "ollama":
      return generateWithOllama(brief);
    default:
      return generateDemoBrief(brief);
  }
}
