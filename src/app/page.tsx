import { Studio } from "@/components/studio";
import { GithubIcon, SparklesIcon } from "@/components/icons";

const REPO_URL = "https://github.com/inkubatrina/ai-vacancy-studio";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-7 sm:px-6 lg:py-10">
      <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-brand to-cyan text-canvas shadow-lg shadow-brand/30">
            <SparklesIcon className="size-6" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              AI Vacancy Studio
            </h1>
            <p className="text-xs text-muted sm:text-sm">
              Генератор вакансий с ИИ и чекером качества — для hh.ru и не только
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-line bg-surface/60 px-3 py-1.5 text-xs text-muted sm:inline">
            портфолио-проект
          </span>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="btn px-3 py-2 text-xs"
            aria-label="Открыть репозиторий на GitHub"
          >
            <GithubIcon className="size-4" />
            GitHub
          </a>
        </div>
      </header>

      <main className="flex-1">
        <Studio />
      </main>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-xs text-muted">
        <p>
          Next.js · TypeScript · Tailwind CSS · OpenAI / Ollama за единым интерфейсом
        </p>
        <p>
          Демо-режим работает без ключей и интернета ·{" "}
          <a className="text-ink/80 underline-offset-4 hover:underline" href={REPO_URL} target="_blank" rel="noreferrer">
            исходный код
          </a>
        </p>
      </footer>
    </div>
  );
}
