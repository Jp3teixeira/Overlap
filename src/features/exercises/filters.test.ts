import { describe, expect, it } from "vitest";
import {
  applyFilters,
  formatUsage,
  filtersToUrl,
  formatDuration,
  formatPlayers,
  formatRest,
  parseFilters,
  searchPattern,
  variantName,
  type ExerciseFilters,
} from "./filters";

describe("parseFilters", () => {
  it("sem params devolve filtros vazios", () => {
    expect(parseFilters({})).toEqual({
      q: "",
      tags: [],
      archived: false,
      players: null,
      sort: "az",
    });
  });

  it("lê pesquisa, etiquetas válidas (pela ordem da lista) e arquivados", () => {
    expect(parseFilters({ q: "  rondo ", tags: "transicoes,posse", arq: "1" })).toMatchObject({
      q: "rondo",
      tags: ["posse", "transicoes"],
      archived: true,
    });
  });

  it("ignora etiquetas desconhecidas e aceita arrays (param repetido)", () => {
    expect(parseFilters({ tags: "posse,nao_existe,;drop table" }).tags).toEqual(["posse"]);
    expect(parseFilters({ q: ["a", "b"], tags: ["finalizacao"] })).toMatchObject({
      q: "a",
      tags: ["finalizacao"],
    });
  });

  it("limita o tamanho da pesquisa", () => {
    expect(parseFilters({ q: "x".repeat(300) }).q).toHaveLength(80);
  });
});

describe("filtersToUrl", () => {
  it("é o inverso de parseFilters", () => {
    const f = {
      q: "1x1",
      tags: ["duelo_1x1" as const, "posse" as const],
      archived: true,
      players: null,
      sort: "az" as const,
    };
    const url = filtersToUrl(f);
    const sp = new URL(url, "https://x.pt").searchParams;
    expect(
      parseFilters({
        q: sp.get("q") ?? undefined,
        tags: sp.get("tags") ?? undefined,
        arq: sp.get("arq") ?? undefined,
      }),
    ).toEqual(f);
  });
  it("sem filtros fica só o caminho", () => {
    expect(filtersToUrl({ q: " ", tags: [], archived: false })).toBe("/exercicios");
  });
});

describe("searchPattern", () => {
  it("embrulha em % para pesquisar em qualquer parte do texto", () => {
    expect(searchPattern("rondo")).toBe("%rondo%");
  });
  it("neutraliza curingas e sintaxe do PostgREST", () => {
    expect(searchPattern("100%_(a),b*")).toBe("%100 a b%");
    expect(searchPattern('x\\"y')).toBe("%x y%");
  });
  it("texto vazio ou só símbolos não filtra", () => {
    expect(searchPattern("   ")).toBeNull();
    expect(searchPattern("%%__")).toBeNull();
  });
});

describe("formatPlayers", () => {
  it("mostra o mínimo com +", () => {
    expect(formatPlayers(6)).toBe("6+");
    expect(formatPlayers(null)).toBe("");
    expect(formatPlayers(8, 12)).toBe("8–12");
    expect(formatPlayers(8, 8)).toBe("8");
    expect(formatPlayers(null, 10)).toBe("até 10");
  });
});

describe("formatDuration", () => {
  it("junta minutos e séries", () => {
    expect(formatDuration(3, 3)).toBe("3 min × 3");
    expect(formatDuration(10, 1)).toBe("10 min");
    expect(formatDuration(10, null)).toBe("10 min");
    expect(formatDuration(null, 4)).toBe("4 séries");
    expect(formatDuration(null, null)).toBe("");
  });
});

describe("formatRest", () => {
  it("formata segundos e minutos", () => {
    expect(formatRest(30)).toBe("30 s");
    expect(formatRest(0)).toBe("0 s");
    expect(formatRest(60)).toBe("1 min");
    expect(formatRest(90)).toBe("1 min 30 s");
    expect(formatRest(null)).toBe("");
  });
});

describe("variantName", () => {
  it("acrescenta (variante)", () => {
    expect(variantName("Rondo 4x2")).toBe("Rondo 4x2 (variante)");
  });
  it("nunca passa os 80 caracteres", () => {
    expect(variantName("x".repeat(80))).toHaveLength(80);
    expect(variantName("x".repeat(80)).endsWith(" (variante)")).toBe(true);
  });
});

describe("parseFilters: jogadores e ordem", () => {
  it("aceita números válidos e ordens conhecidas", () => {
    expect(parseFilters({ jog: "10", ordem: "usados" })).toMatchObject({
      players: 10,
      sort: "usados",
    });
    expect(parseFilters({ jog: "0", ordem: "x" })).toMatchObject({ players: null, sort: "az" });
    expect(filtersToUrl({ q: "", tags: [], archived: false, players: 8, sort: "recentes" })).toBe(
      "/exercicios?jog=8&ordem=recentes",
    );
  });
});

describe("applyFilters", () => {
  const ex = (
    id: string,
    name: string,
    min: number | null,
    max: number | null,
    created_at: string,
    search_text = "",
  ) => ({
    id,
    name,
    tags: ["posse" as const],
    min_players: min,
    max_players: max,
    created_at,
    search_text,
  });
  const list = [
    ex("1", "Rondo 4x1", 5, 5, "2026-01-01"),
    ex("2", "Posse com apoios", 8, 12, "2026-03-01", "Receção orientada"),
    ex("3", "Finalização", null, null, "2026-02-01"),
  ];
  const base: ExerciseFilters = { q: "", tags: [], archived: false };

  it("pesquisa sem acentos e em todas as palavras", () => {
    expect(applyFilters(list, { ...base, q: "rececao" }).map((e) => e.id)).toEqual(["2"]);
    expect(applyFilters(list, { ...base, q: "posse orientada" }).map((e) => e.id)).toEqual(["2"]);
  });

  it("jogadores: fica o que cabe no intervalo (sem limites = cabe sempre)", () => {
    expect(applyFilters(list, { ...base, players: 10 }).map((e) => e.id)).toEqual(["3", "2"]);
  });

  it("ordena por nome, por uso ou pelos mais novos", () => {
    expect(applyFilters(list, base).map((e) => e.id)).toEqual(["3", "2", "1"]);
    const usage = new Map([["1", { count: 5, last: "2026-12-01" }]]);
    expect(applyFilters(list, { ...base, sort: "usados" }, usage)[0].id).toBe("1");
    expect(applyFilters(list, { ...base, sort: "recentes" }).map((e) => e.id)).toEqual([
      "2",
      "3",
      "1",
    ]);
  });
});

describe("formatUsage", () => {
  it("diz quantas vezes e a última", () => {
    expect(formatUsage(undefined, (d) => d)).toBe("Ainda não usado");
    expect(formatUsage({ count: 3, last: "2026-12-01" }, (d) => d)).toBe(
      "Usado 3× · último 2026-12-01",
    );
    expect(formatUsage({ count: 1, last: null }, (d) => d)).toBe("Planeado 1×");
  });
});
