import { describe, expect, it } from "vitest";
import { exerciseSchema } from "./exercises/schemas";
import { reorderSchema, sessionItemSchema, sessionSchema } from "./training/schemas";

const id = "a0000000-0000-4000-8000-000000000001";

describe("exerciseSchema", () => {
  it("só exige nome e uma etiqueta", () => {
    const r = exerciseSchema.parse({ name: "Jogo do Galo", tags: ["aquecimento"] });
    expect(r.description).toBeNull();
    expect(r.tags).toEqual(["aquecimento"]);
  });
  it("rejeita sem etiquetas", () => {
    const r = exerciseSchema.safeParse({ name: "X", tags: [] });
    expect(r.success).toBe(false);
  });
  it("converte os números do formulário e aceita o campo desenhado", () => {
    const r = exerciseSchema.parse({
      name: "3 vs 3",
      tags: ["org_defensiva"],
      duration_min: "3",
      series: "3",
      rest_seconds: "30",
      min_players: "6",
      success_criteria: "  Fechar o centro ",
      diagram: { v: 1, field: "quadrado", pieces: [], arrows: [], zones: [] },
    });
    expect(r).toMatchObject({
      duration_min: 3,
      series: 3,
      rest_seconds: 30,
      min_players: 6,
      success_criteria: "Fechar o centro",
    });
    expect(r.diagram?.field).toBe("quadrado");
  });
  it("sem desenho o campo fica null; desenho inválido é recusado", () => {
    expect(exerciseSchema.parse({ name: "X", tags: ["posse"] }).diagram).toBeNull();
    expect(
      exerciseSchema.safeParse({ name: "X", tags: ["posse"], diagram: { v: 1, field: "lua" } })
        .success,
    ).toBe(false);
  });
  it("descanso e séries têm limites", () => {
    expect(
      exerciseSchema.safeParse({ name: "X", tags: ["posse"], rest_seconds: "601" }).success,
    ).toBe(false);
    expect(exerciseSchema.safeParse({ name: "X", tags: ["posse"], series: "0" }).success).toBe(
      false,
    );
  });
  it("jogadores: o máximo não pode ser menor que o mínimo", () => {
    const bad = exerciseSchema.safeParse({
      name: "X",
      tags: ["posse"],
      min_players: "10",
      max_players: "8",
    });
    expect(bad.success).toBe(false);
    expect(bad.error?.issues[0].path).toEqual(["max_players"]);
    expect(
      exerciseSchema.parse({ name: "X", tags: ["posse"], min_players: "8", max_players: "12" }),
    ).toMatchObject({ min_players: 8, max_players: 12, organization: null, coaching_points: null });
  });
});

describe("training schemas", () => {
  it("treino: só a data é obrigatória", () => {
    expect(sessionSchema.parse({ session_date: "2026-11-05" })).toMatchObject({
      target_duration_min: null,
      start_time: null,
    });
  });
  it("item: exercício da biblioteca ou título livre, nunca nenhum", () => {
    expect(sessionItemSchema.safeParse({ session_id: id, duration_min: "15" }).success).toBe(false);
    expect(
      sessionItemSchema.safeParse({
        session_id: id,
        custom_title: "Jogo final",
        duration_min: "15",
      }).success,
    ).toBe(true);
    expect(
      sessionItemSchema.safeParse({ session_id: id, exercise_id: id, duration_min: 0 }).success,
    ).toBe(false);
  });
  it("reordenar precisa de pelo menos um item", () => {
    expect(reorderSchema.safeParse({ session_id: id, item_ids: [] }).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("normaliza o email e explica o que falta", async () => {
    const { loginSchema } = await import("./auth/schemas");
    expect(loginSchema.parse({ email: " Treinador@Exemplo.PT ", password: "x" }).email).toBe(
      "treinador@exemplo.pt",
    );
    const r = loginSchema.safeParse({ email: "", password: "" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const msgs = r.error.issues.map((i) => i.message);
      expect(msgs).toContain("Escreve o email.");
      expect(msgs).toContain("Escreve a password.");
    }
  });
});
