import { describe, expect, it } from "vitest";
import { sessionShareText } from "./share-text";

describe("sessionShareText", () => {
  it("escreve o treino por partes, com notas, material e link", () => {
    const text = sessionShareText(
      {
        session_date: "2026-12-16",
        start_time: "19:15:00",
        target_duration_min: 60,
        objectives: "Sair a jogar",
        expected_players: 12,
        space: null,
      },
      [
        {
          block: "fundamental",
          duration_min: 20,
          notes: "Só 2 toques",
          custom_title: null,
          exercise: { name: "Posse 4v4+2", equipment: "8 cones e coletes" },
        },
        {
          block: "inicial",
          duration_min: 10,
          notes: null,
          custom_title: "Ativação",
          exercise: null,
        },
      ],
      "https://exemplo.test/p/abc",
    );
    expect(text).toBe(
      [
        "*Treino · Quarta, 16 dez, 19:15*",
        "30/60 min · 12 jogadores",
        "",
        "Objetivo: Sair a jogar",
        "",
        "*Parte inicial* (10 min)",
        "1. Ativação · 10′",
        "",
        "*Parte fundamental* (20 min)",
        "2. Posse 4v4+2 · 20′",
        "   Só 2 toques",
        "",
        "Material: 8 cones, coletes",
        "",
        "https://exemplo.test/p/abc",
      ].join("\n"),
    );
  });
});
