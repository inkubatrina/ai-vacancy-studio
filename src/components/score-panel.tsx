"use client";

import type { CheckStatus, VacancyScore } from "@/lib/score";

const STATUS_COLOR: Record<CheckStatus, string> = {
  pass: "bg-ok",
  warn: "bg-warn",
  fail: "bg-bad",
};

const GRADE_COLOR: Record<VacancyScore["grade"], string> = {
  A: "var(--color-ok)",
  B: "var(--color-cyan)",
  C: "var(--color-warn)",
  D: "var(--color-bad)",
};

export function ScorePanel({ score }: { score: VacancyScore }) {
  const angle = Math.round((score.total / 100) * 360);

  return (
    <div className="card p-4">
      <div className="flex items-start gap-4">
        <div
          className="relative grid size-16 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(${GRADE_COLOR[score.grade]} ${angle}deg, var(--color-line) ${angle}deg)`,
          }}
          role="img"
          aria-label={`Оценка вакансии ${score.total} из 100`}
        >
          <div className="grid size-[52px] place-items-center rounded-full bg-surface">
            <span className="text-lg font-semibold leading-none text-ink">{score.total}</span>
            <span className="text-[10px] leading-none text-muted">из 100</span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-ink">Чекер вакансии</h3>
            <span
              className="rounded-md px-1.5 py-0.5 text-[11px] font-bold"
              style={{ color: GRADE_COLOR[score.grade], background: `color-mix(in oklab, ${GRADE_COLOR[score.grade]} 18%, transparent)` }}
            >
              {score.grade}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            Локальные эвристики: структура, вилка, стоп-слова. Работает без ИИ и без сети.
          </p>

          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {score.checks.map((check) => (
              <li key={check.id} className="flex items-start gap-2" title={check.detail}>
                <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${STATUS_COLOR[check.status]}`} />
                <span className="text-xs leading-snug text-ink/80">
                  {check.label}
                  {check.status !== "pass" && (
                    <span className="block text-[11px] text-muted">{check.detail}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
