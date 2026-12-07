import { describe, expect, it } from "vitest";

import { parseBrief, sampleBrief } from "@/lib/brief";

describe("parseBrief", () => {
  it("нормализует корректный бриф", () => {
    const result = parseBrief({
      ...sampleBrief,
      company: "  Северный   Ветер ",
      skills: [" Python ", "Python", "", "PyTorch"],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.brief.company).toBe("Северный Ветер");
    expect(result.brief.skills).toEqual(["Python", "PyTorch"]);
    expect(result.brief.grade).toBe("middle");
  });

  it("подставляет компанию по умолчанию", () => {
    const result = parseBrief({ role: "Data Scientist", company: "" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brief.company).toBe("Наша компания");
  });

  it("очищает зарплату от лишних символов", () => {
    const result = parseBrief({ role: "ML-инженер", salaryFrom: "от 220 000 ₽" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brief.salaryFrom).toBe("220 000");
  });

  it("отклоняет бриф без роли", () => {
    const result = parseBrief({ role: " " });
    expect(result.ok).toBe(false);
  });

  it("отклоняет не-объект", () => {
    expect(parseBrief(null).ok).toBe(false);
    expect(parseBrief("строка").ok).toBe(false);
  });

  it("обрезает список навыков до 12", () => {
    const skills = Array.from({ length: 20 }, (_, index) => `skill-${index}`);
    const result = parseBrief({ role: "Инженер", skills });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brief.skills).toHaveLength(12);
  });
});
