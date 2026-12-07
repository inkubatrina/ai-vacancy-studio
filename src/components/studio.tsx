"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { emptyBrief, sampleBrief } from "@/lib/brief";
import { scoreVacancy } from "@/lib/score";
import type { ApiError, Brief, GenerateResponse, ProviderId } from "@/lib/types";
import { BriefForm, type EngineChoice } from "./brief-form";
import { AlertIcon, SparklesIcon } from "./icons";
import { ScorePanel } from "./score-panel";
import { VacancyView, type Tab } from "./vacancy-view";

interface ConfigResponse {
  defaultProvider: ProviderId;
  defaultModel?: string;
  available: ProviderId[];
}

const FALLBACK_CONFIG: ConfigResponse = {
  defaultProvider: "demo",
  available: ["demo"],
};

const PROVIDER_LABEL: Record<ProviderId, string> = {
  demo: "Демо-движок",
  openai: "OpenAI",
  ollama: "Ollama",
};

export function Studio() {
  const [brief, setBrief] = useState<Brief>(emptyBrief);
  const [engine, setEngine] = useState<EngineChoice>("auto");
  const [config, setConfig] = useState<ConfigResponse>(FALLBACK_CONFIG);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [usedBrief, setUsedBrief] = useState<Brief>(emptyBrief);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<Tab>("card");
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/config", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: ConfigResponse) => setConfig(data))
      .catch(() => setConfig(FALLBACK_CONFIG));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (result && window.innerWidth < 1024) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  const score = useMemo(
    () => (result ? scoreVacancy(result.vacancy, usedBrief) : null),
    [result, usedBrief],
  );

  async function generate(engineOverride?: EngineChoice) {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, provider: engineOverride ?? engine }),
      });
      const data = (await response.json()) as GenerateResponse | ApiError;

      if (!response.ok) {
        setError(data as ApiError);
        return;
      }

      setResult(data as GenerateResponse);
      setUsedBrief(brief);
      setTab("card");
    } catch {
      setError({
        error: "Сервер не ответил.",
        hint: "Проверьте, что приложение запущено, и попробуйте снова.",
      });
    } finally {
      setLoading(false);
    }
  }

  const providerLabel = result
    ? `${PROVIDER_LABEL[result.provider.id]}${result.provider.model ? ` · ${result.provider.model}` : ""}`
    : config.defaultProvider === "demo"
      ? "Демо-движок · ключ не нужен"
      : `${PROVIDER_LABEL[config.defaultProvider]}${config.defaultModel ? ` · ${config.defaultModel}` : ""}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1.5 text-xs text-muted">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-ok" />
          </span>
          {providerLabel}
        </div>
        {result && (
          <span className="text-xs text-muted">
            {result.elapsedMs} мс · {result.vacancy.requirements.length + result.vacancy.responsibilities.length} пунктов
          </span>
        )}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-5">
          <BriefForm
            brief={brief}
            onChange={setBrief}
            onSubmit={() => generate()}
            onSample={() => {
              setBrief(sampleBrief);
              setError(null);
            }}
            onReset={() => {
              setBrief(emptyBrief);
              setResult(null);
              setError(null);
            }}
            loading={loading}
            engine={engine}
            onEngineChange={setEngine}
            available={config.available}
            defaultProvider={config.defaultProvider}
          />
        </div>

        <div ref={resultRef} className="space-y-4">
          {error && (
            <div className="card border-bad/40 p-4">
              <div className="flex items-start gap-3">
                <AlertIcon className="mt-0.5 size-5 shrink-0 text-bad" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{error.error}</p>
                  {error.hint && <p className="mt-1 text-xs text-muted">{error.hint}</p>}
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => generate()} className="btn px-3 py-1.5 text-xs">
                      Повторить
                    </button>
                    <button
                      type="button"
                      onClick={() => generate("demo")}
                      className="btn btn-primary px-3 py-1.5 text-xs"
                    >
                      Сгенерировать в демо
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {loading && (
            <div className="card space-y-3 p-6">
              <div className="h-5 w-1/3 animate-pulse rounded bg-line" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-line/70" />
              <div className="h-3 w-4/6 animate-pulse rounded bg-line/70" />
              <div className="pt-3" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-line" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-line/70" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-line/70" />
            </div>
          )}

          {!loading && !error && !result && (
            <div className="card flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
              <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand to-cyan text-canvas shadow-lg shadow-brand/25">
                <SparklesIcon className="size-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-ink">Опишите роль — получите вакансию</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted">
                  Заполните бриф слева и нажмите «Сгенерировать». Можно начать с кнопки «Пример».
                </p>
              </div>
              <div className="grid w-full max-w-md grid-cols-1 gap-2 text-left sm:grid-cols-3">
                {[
                  ["Готовый текст", "описание, обязанности, условия"],
                  ["Экспорт для hh.ru", "копипаст и ключевые навыки"],
                  ["Чекер качества", "структура и стоп-слова"],
                ].map(([title, text]) => (
                  <div key={title} className="rounded-xl border border-line bg-panel/50 p-3">
                    <p className="text-xs font-semibold text-ink">{title}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && result && (
            <>
              {score && <ScorePanel score={score} />}
              <VacancyView
                vacancy={result.vacancy}
                brief={usedBrief}
                tab={tab}
                onTabChange={setTab}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
