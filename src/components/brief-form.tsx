"use client";

import type { FormEvent, KeyboardEvent } from "react";
import { useState } from "react";

import type { Brief, Grade, ProviderId, Tone, WorkFormat } from "@/lib/types";
import { GRADES, FORMATS, TONES } from "@/lib/types";
import { CloseIcon, RefreshIcon, SparklesIcon } from "./icons";

export type EngineChoice = ProviderId | "auto";

const GRADE_LABEL: Record<Grade, string> = {
  junior: "Junior",
  middle: "Middle",
  senior: "Senior",
  lead: "Lead",
};

const FORMAT_LABEL: Record<WorkFormat, string> = {
  remote: "Удалённо",
  hybrid: "Гибрид",
  office: "Офис",
};

const TONE_LABEL: Record<Tone, string> = {
  friendly: "Дружелюбный",
  formal: "Формальный",
  startup: "Стартап",
};

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  render: (option: T) => string;
  onChange: (value: T) => void;
}

function Segmented<T extends string>({
  label,
  value,
  options,
  render,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="grid gap-1 rounded-xl border border-line bg-panel/60 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((option) => {
          const active = option === value;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              aria-pressed={active}
              className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-brand/20 text-ink shadow-sm ring-1 ring-brand/40"
                  : "text-muted hover:text-ink"
              }`}
            >
              {render(option)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface BriefFormProps {
  brief: Brief;
  onChange: (brief: Brief) => void;
  onSubmit: () => void;
  onSample: () => void;
  onReset: () => void;
  loading: boolean;
  engine: EngineChoice;
  onEngineChange: (engine: EngineChoice) => void;
  available: ProviderId[];
  defaultProvider: ProviderId;
}

export function BriefForm({
  brief,
  onChange,
  onSubmit,
  onSample,
  onReset,
  loading,
  engine,
  onEngineChange,
  available,
  defaultProvider,
}: BriefFormProps) {
  const [skillDraft, setSkillDraft] = useState("");
  const canSubmit = brief.role.trim().length >= 2 && !loading;

  function patch(partial: Partial<Brief>) {
    onChange({ ...brief, ...partial });
  }

  function addSkill() {
    const value = skillDraft.trim().replace(/,+$/, "");
    if (!value) return;
    if (brief.skills.some((skill) => skill.toLowerCase() === value.toLowerCase())) {
      setSkillDraft("");
      return;
    }
    if (brief.skills.length >= 12) return;
    patch({ skills: [...brief.skills, value] });
    setSkillDraft("");
  }

  function onSkillKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addSkill();
    }
    if (event.key === "Backspace" && skillDraft === "" && brief.skills.length > 0) {
      patch({ skills: brief.skills.slice(0, -1) });
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (canSubmit) onSubmit();
  }

  const autoLabel = `Авто${
    defaultProvider === "demo" ? " · демо" : defaultProvider === "openai" ? " · OpenAI" : " · Ollama"
  }`;

  return (
    <form onSubmit={handleSubmit} className="card flex flex-col gap-5 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Бриф вакансии</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Чем точнее вводные, тем меньше править текст руками.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg p-2 text-muted transition hover:bg-panel hover:text-ink"
          title="Сбросить бриф"
          aria-label="Сбросить бриф"
        >
          <RefreshIcon className="size-4" />
        </button>
      </div>

      <div className="grid gap-3">
        <div>
          <label className="label" htmlFor="role">
            Роль <span className="text-brand">*</span>
          </label>
          <input
            id="role"
            className="input"
            value={brief.role}
            onChange={(event) => patch({ role: event.target.value })}
            placeholder="ML-инженер, Data Scientist, Prompt Engineer…"
            maxLength={80}
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="company">
            Компания
          </label>
          <input
            id="company"
            className="input"
            value={brief.company}
            onChange={(event) => patch({ company: event.target.value })}
            placeholder="Название или «скрыто»"
            maxLength={80}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <Segmented
          label="Грейд"
          value={brief.grade}
          options={GRADES}
          render={(option) => GRADE_LABEL[option]}
          onChange={(grade) => patch({ grade })}
        />
        <Segmented
          label="Формат"
          value={brief.format}
          options={FORMATS}
          render={(option) => FORMAT_LABEL[option]}
          onChange={(format) => patch({ format })}
        />
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="label" htmlFor="location">
            Локация
          </label>
          <input
            id="location"
            className="input"
            value={brief.location}
            onChange={(event) => patch({ location: event.target.value })}
            placeholder="Москва / любой город"
            maxLength={60}
          />
        </div>
        <div>
          <span className="label">Зарплата, ₽ на руки</span>
          <div className="flex items-center gap-2">
            <input
              className="input"
              value={brief.salaryFrom ?? ""}
              onChange={(event) => patch({ salaryFrom: event.target.value })}
              placeholder="от 220 000"
              inputMode="numeric"
              maxLength={20}
              aria-label="Зарплата от"
            />
            <span className="text-xs text-muted">—</span>
            <input
              className="input"
              value={brief.salaryTo ?? ""}
              onChange={(event) => patch({ salaryTo: event.target.value })}
              placeholder="до 320 000"
              inputMode="numeric"
              maxLength={20}
              aria-label="Зарплата до"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="skills">
          Ключевые навыки
        </label>
        <div className="flex gap-2">
          <input
            id="skills"
            className="input"
            value={skillDraft}
            onChange={(event) => setSkillDraft(event.target.value)}
            onKeyDown={onSkillKeyDown}
            placeholder="Python, PyTorch… Enter — добавить"
            maxLength={24}
          />
          <button type="button" onClick={addSkill} className="btn shrink-0 px-3">
            +
          </button>
        </div>
        {brief.skills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {brief.skills.map((skill) => (
              <span key={skill} className="chip">
                {skill}
                <button
                  type="button"
                  onClick={() => patch({ skills: brief.skills.filter((item) => item !== skill) })}
                  className="rounded p-0.5 text-muted transition hover:text-bad"
                  aria-label={`Удалить навык ${skill}`}
                >
                  <CloseIcon className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="label" htmlFor="tone">
          Тон текста
        </label>
        <select
          id="tone"
          className="select"
          value={brief.tone}
          onChange={(event) => patch({ tone: event.target.value as Tone })}
        >
          {TONES.map((tone) => (
            <option key={tone} value={tone} className="bg-panel">
              {TONE_LABEL[tone]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label" htmlFor="notes">
          Дополнительно
        </label>
        <textarea
          id="notes"
          className="input min-h-20 resize-y"
          value={brief.notes ?? ""}
          onChange={(event) => patch({ notes: event.target.value })}
          placeholder="Продукт, команда, особые условия…"
          maxLength={400}
        />
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <label className="label" htmlFor="engine">
          Движок
        </label>
        <select
          id="engine"
          className="select"
          value={engine}
          onChange={(event) => onEngineChange(event.target.value as EngineChoice)}
        >
          <option value="auto" className="bg-panel">
            {autoLabel}
          </option>
          <option value="demo" className="bg-panel">
            Демо (без ключа)
          </option>
          <option value="openai" className="bg-panel" disabled={!available.includes("openai")}>
            OpenAI{available.includes("openai") ? "" : " — нет ключа"}
          </option>
          <option value="ollama" className="bg-panel" disabled={!available.includes("ollama")}>
            Ollama{available.includes("ollama") ? "" : " — не настроена"}
          </option>
        </select>
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={!canSubmit} className="btn btn-primary flex-1">
          {loading ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-canvas/40 border-t-canvas" />
              Генерируем…
            </>
          ) : (
            <>
              <SparklesIcon className="size-4" />
              Сгенерировать
            </>
          )}
        </button>
        <button type="button" onClick={onSample} className="btn shrink-0" disabled={loading}>
          Пример
        </button>
      </div>
    </form>
  );
}
