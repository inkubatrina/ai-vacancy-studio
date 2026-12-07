import { parseBrief } from "@/lib/brief";
import { generateVacancy, ProviderError, resolveProvider } from "@/lib/providers";
import type { ApiError, GenerateResponse, ProviderId } from "@/lib/types";

const OVERRIDES: Array<ProviderId | "auto"> = ["auto", "demo", "openai", "ollama"];

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Не удалось прочитать тело запроса: ожидался JSON." } satisfies ApiError,
      { status: 400 },
    );
  }

  const payload = (body ?? {}) as { brief?: unknown; provider?: unknown };
  const parsed = parseBrief(payload.brief);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error } satisfies ApiError, { status: 400 });
  }

  const requested = OVERRIDES.includes(payload.provider as ProviderId | "auto")
    ? (payload.provider as ProviderId | "auto")
    : "auto";

  const startedAt = Date.now();

  try {
    const provider = resolveProvider(requested);
    const vacancy = await generateVacancy(provider, parsed.brief);

    return Response.json({
      vacancy,
      provider,
      elapsedMs: Date.now() - startedAt,
    } satisfies GenerateResponse);
  } catch (error) {
    if (error instanceof ProviderError) {
      return Response.json(
        { error: error.message, hint: error.hint } satisfies ApiError,
        { status: 502 },
      );
    }

    console.error("[api/generate] unexpected error", error);
    return Response.json(
      {
        error: "Не получилось сгенерировать вакансию.",
        hint: "Попробуйте ещё раз или переключитесь на демо-движок.",
      } satisfies ApiError,
      { status: 500 },
    );
  }
}
