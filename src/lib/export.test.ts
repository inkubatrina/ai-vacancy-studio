import { describe, expect, it } from "vitest";

import { sampleBrief } from "@/lib/brief";
import { generateDemoBrief } from "@/lib/generate-demo";
import { slugify, toHhDescription, toHhSkills, toHhText, toMarkdown } from "@/lib/export";

const brief = sampleBrief;
const vacancy = generateDemoBrief(brief);

describe("export", () => {
  it("Markdown содержит заголовок и все секции", () => {
    const md = toMarkdown(vacancy, brief);
    expect(md.startsWith("# ")).toBe(true);
    expect(md).toContain("## Обязанности");
    expect(md).toContain("## Требования");
    expect(md).toContain("## Ключевые навыки");
    expect(md).toContain("## Вопросы на интервью");
  });

  it("описание для hh.ru не содержит служебных блоков", () => {
    const description = toHhDescription(vacancy);
    expect(description).toContain("Обязанности");
    expect(description).not.toContain("Ключевые навыки");
    expect(description).not.toContain("Вопросы на интервью");
  });

  it("навыки для hh.ru идут через запятую", () => {
    expect(toHhSkills(vacancy)).toBe(vacancy.stack.join(", "));
  });

  it("полный текст включает название и вилку", () => {
    const text = toHhText(vacancy, brief);
    expect(text).toContain("Название вакансии:");
    expect(text).toContain("Зарплата:");
  });

  it("slugify транслитерирует кириллицу", () => {
    expect(slugify("ML-инженер (Middle)")).toBe("ml-inzhener-middle");
    expect(slugify("   ")).toBe("vacancy");
  });
});
