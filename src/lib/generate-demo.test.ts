import { describe, expect, it } from "vitest";

import { generateDemoBrief } from "@/lib/generate-demo";
import { sampleBrief } from "@/lib/brief";
import type { Brief } from "@/lib/types";

const brief: Brief = {
  ...sampleBrief,
  company: "Северный Ветер",
};

describe("generateDemoBrief", () => {
  it("возвращает заполненную вакансию", () => {
    const vacancy = generateDemoBrief(brief);

    expect(vacancy.title).toContain("ML-инженер");
    expect(vacancy.title).toContain("Middle");
    expect(vacancy.summary.length).toBeGreaterThan(80);
    expect(vacancy.responsibilities.length).toBeGreaterThanOrEqual(4);
    expect(vacancy.requirements.length).toBeGreaterThanOrEqual(4);
    expect(vacancy.conditions.length).toBeGreaterThanOrEqual(4);
    expect(vacancy.interviewQuestions.length).toBeGreaterThanOrEqual(4);
  });

  it("включает навыки в стек и добавляет Git", () => {
    const vacancy = generateDemoBrief(brief);
    expect(vacancy.stack).toContain("Python");
    expect(vacancy.stack).toContain("Git");
  });

  it("детерминирован для одинакового брифа", () => {
    expect(generateDemoBrief(brief)).toEqual(generateDemoBrief({ ...brief }));
  });

  it("добавляет вилку, только если она указана", () => {
    const withSalary = generateDemoBrief(brief);
    expect(withSalary.conditions.some((line) => line.includes("Зарплата"))).toBe(true);

    const withoutSalary = generateDemoBrief({ ...brief, salaryFrom: "", salaryTo: "" });
    expect(withoutSalary.conditions.some((line) => line.includes("Зарплата"))).toBe(false);
  });

  it("учитывает формат работы", () => {
    const remote = generateDemoBrief({ ...brief, format: "remote" });
    expect(remote.conditions[0]).toMatch(/Удалённый формат/);

    const office = generateDemoBrief({ ...brief, format: "office" });
    expect(office.conditions[0]).toMatch(/офисе/);
  });
});
