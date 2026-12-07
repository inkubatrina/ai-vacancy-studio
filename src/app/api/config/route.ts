import { connection } from "next/server";

import { ollamaConfig } from "@/lib/providers/ollama";
import { openaiModel } from "@/lib/providers/openai";
import { resolveProvider } from "@/lib/providers";
import type { ProviderId } from "@/lib/types";

interface ConfigResponse {
  defaultProvider: ProviderId;
  defaultModel?: string;
  available: ProviderId[];
}

/**
 * Отдаёт клиенту, какой движок выбран и что настроено.
 * connection() обязателен: env читается на каждый запрос, а не на этапе сборки.
 */
export async function GET() {
  await connection();

  const provider = resolveProvider();
  const available: ProviderId[] = ["demo"];
  if (process.env.OPENAI_API_KEY?.trim()) available.push("openai");
  if (process.env.OLLAMA_BASE_URL?.trim()) available.push("ollama");

  const payload: ConfigResponse = {
    defaultProvider: provider.id,
    defaultModel:
      provider.id === "openai"
        ? openaiModel()
        : provider.id === "ollama"
          ? ollamaConfig().model
          : undefined,
    available,
  };

  return Response.json(payload);
}
