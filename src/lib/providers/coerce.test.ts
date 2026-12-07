import { describe, expect, it } from "vitest";

import { coerceVacancy, extractJson } from "@/lib/providers/coerce";

const valid = {
  title: "ML-инженер (Middle)",
  summary: "Короткое описание роли.",
  responsibilities: ["Писать код", "Ревьюить код"],
  requirements: ["Python"],
  niceToHave: ["MLOps"],
  conditions: ["Удалённо"],
  stack: ["Python", "PyTorch"],
  interviewQuestions: ["Расскажите о себе"],
};

describe("extractJson", () => {
  it("парсит чистый JSON", () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
  });

  it("достаёт JSON из markdown-обёртки", () => {
    const text = '```json\n{"a": 2}\n```';
    expect(extractJson(text)).toEqual({ a: 2 });
  });

  it("достаёт JSON из текста с преамбулой", () => {
    const text = 'Вот вакансия: {"a": 3} — готово.';
    expect(extractJson(text)).toEqual({ a: 3 });
  });

  it("возвращает null для мусора", () => {
    expect(extractJson("не json")).toBeNull();
  });
});

describe("coerceVacancy", () => {
  it("приводит корректный ответ к Vacancy", () => {
    const vacancy = coerceVacancy(valid);
    expect(vacancy?.title).toBe("ML-инженер (Middle)");
    expect(vacancy?.stack).toEqual(["Python", "PyTorch"]);
  });

  it("обрезает лишние элементы массивов", () => {
    const many = Array.from({ length: 30 }, (_, index) => `item-${index}`);
    const vacancy = coerceVacancy({ ...valid, responsibilities: many });
    expect(vacancy?.responsibilities).toHaveLength(10);
  });

  it("возвращает null без обязательных секций", () => {
    expect(coerceVacancy({ ...valid, requirements: [] })).toBeNull();
    expect(coerceVacancy({ title: "Без описания" })).toBeNull();
    expect(coerceVacancy(null)).toBeNull();
  });
});
