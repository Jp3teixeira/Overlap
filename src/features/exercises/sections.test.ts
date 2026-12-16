import { describe, expect, it } from "vitest";
import { EXERCISE_SECTIONS, missingForClarity } from "./sections";

describe("missingForClarity", () => {
  it("pede campo, organização, como funciona e regras", () => {
    expect(
      missingForClarity({ hasDiagram: false, organization: null, description: " ", rules: null }),
    ).toEqual(["Campo", "Organização", "Como funciona", "Regras"]);
  });
  it("completo quando tem os quatro", () => {
    expect(
      missingForClarity({ hasDiagram: true, organization: "a", description: "b", rules: "c" }),
    ).toEqual([]);
  });
  it("as secções têm chaves únicas", () => {
    const keys = EXERCISE_SECTIONS.map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
