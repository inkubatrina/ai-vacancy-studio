"use client";

import type { Brief, Vacancy } from "@/lib/types";
import { toHhDescription, toHhSkills, toMarkdown, slugify } from "@/lib/export";
import { CopyButton } from "./copy-button";
import { DownloadIcon } from "./icons";

type Tab = "card" | "hh" | "md";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "card", label: "Карточка" },
  { id: "hh", label: "Для hh.ru" },
  { id: "md", label: "Markdown" },
];

function Section({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
        {title}
      </h4>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-relaxed text-ink/90">
            <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-brand/70" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function HhField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel/60">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</span>
        <CopyButton value={value} label="Копировать" className="px-2 py-1 text-[11px]" />
      </div>
      <pre className="whitespace-pre-wrap break-words px-3 py-3 font-mono text-[13px] leading-relaxed text-ink/90">
        {value}
      </pre>
    </div>
  );
}

interface VacancyViewProps {
  vacancy: Vacancy;
  brief: Brief;
  tab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function VacancyView({ vacancy, brief, tab, onTabChange }: VacancyViewProps) {
  const hhDescription = toHhDescription(vacancy);
  const hhSkills = toHhSkills(vacancy);
  const mdText = toMarkdown(vacancy, brief);

  const activeText =
    tab === "hh" ? hhDescription : tab === "md" ? mdText : `${vacancy.title}\n\n${vacancy.summary}`;

  function download() {
    const blob = new Blob([mdText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugify(vacancy.title)}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="card flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex gap-1 rounded-xl border border-line bg-panel/60 p-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-pressed={tab === item.id}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === item.id ? "bg-brand/20 text-ink ring-1 ring-brand/40" : "text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <CopyButton value={activeText} label="Копировать" className="px-3 py-1.5 text-xs" />
          <button type="button" onClick={download} className="btn px-3 py-1.5 text-xs">
            <DownloadIcon className="size-3.5" />
            .md
          </button>
        </div>
      </div>

      <div className="p-5">
        {tab === "card" && (
          <article className="space-y-5">
            <header>
              <h3 className="text-xl font-semibold tracking-tight text-ink">{vacancy.title}</h3>
              <p className="mt-1 text-sm text-muted">
                {brief.company}
                {brief.location ? ` · ${brief.location}` : ""}
                {brief.format === "remote" ? " · удалённо" : brief.format === "hybrid" ? " · гибрид" : " · офис"}
              </p>
            </header>

            <p className="text-sm leading-relaxed text-ink/85">{vacancy.summary}</p>

            {vacancy.stack.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {vacancy.stack.map((skill) => (
                  <span key={skill} className="chip">
                    {skill}
                  </span>
                ))}
              </div>
            )}

            <Section title="Обязанности" items={vacancy.responsibilities} />
            <Section title="Требования" items={vacancy.requirements} />
            <Section title="Будет плюсом" items={vacancy.niceToHave} />
            <Section title="Условия" items={vacancy.conditions} />
            <Section title="Вопросы на интервью" items={vacancy.interviewQuestions} />
          </article>
        )}

        {tab === "hh" && (
          <div className="space-y-3">
            <p className="text-xs text-muted">
              Три поля — три вставки в форму создания вакансии на hh.ru.
            </p>
            <HhField label="Название вакансии" value={vacancy.title} />
            <HhField label="Описание вакансии" value={hhDescription} />
            <HhField label="Ключевые навыки" value={hhSkills} />
            <p className="text-[11px] leading-relaxed text-muted">
              Вопросы на интервью есть на вкладке «Карточка» — их не нужно публиковать.
            </p>
          </div>
        )}

        {tab === "md" && (
          <pre className="whitespace-pre-wrap break-words rounded-xl border border-line bg-panel/60 p-4 font-mono text-[13px] leading-relaxed text-ink/90">
            {mdText}
          </pre>
        )}
      </div>
    </div>
  );
}

export type { Tab };
