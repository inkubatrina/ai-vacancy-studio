import { describe, expect, it } from "vitest";

import { sampleBrief } from "@/lib/brief";
import { generateDemoBrief } from "@/lib/generate-demo";
import { scoreVacancy } from "@/lib/score";

const brief = sampleBrief;

describe("scoreVacancy", () => {
  it("даёт высокую оценку полной вакансии", () => {
    const score = scoreVacancy(generateDemoBrief(brief), brief);
    expect(score.total).toBeGreaterThanOrEqual(90);
    expect(["A", "B"]).toContain(score.grade);
  });

  it("снижает оценку без вилки", () => {
    const score = scoreVacancy(generateDemoBrief(brief), {
      ...brief,
      salaryFrom: "",
      salaryTo: "",
    });
    const salaryCheck = score.checks.find((check) => check.id === "salary");
    expect(salaryCheck?.status).toBe("warn");
    expect(score.total).toBeLessThan(100);
  });

  it("ловит дискриминационные штампы", () => {
    const vacancy = generateDemoBrief(brief);
    vacancy.summary += " У нас молодой коллектив и все стрессоустойчивые.";

    const score = scoreVacancy(vacancy, brief);
    const cliches = score.checks.find((check) => check.id === "clichés");
    expect(cliches?.status).toBe("fail");
  });

  it("требует обязанности и условия", () => {
    const vacancy = generateDemoBrief(brief);
    vacancy.conditions = [];
    const score = scoreVacancy(vacancy, brief);
    expect(score.checks.find((check) => check.id === "conditions")?.status).toBe("fail");
  });

  it("всегда возвращает 7 проверок и сумму весов 100", () => {
    const score = scoreVacancy(generateDemoBrief(brief), brief);
    expect(score.checks).toHaveLength(7);
    expect(score.checks.reduce((sum, check) => sum + check.weight, 0)).toBe(100);
  });
});
