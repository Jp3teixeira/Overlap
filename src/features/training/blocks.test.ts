import { describe, expect, it } from "vitest";
import { groupByBlock, moveItem, setItemBlock, sortByBlock } from "./blocks";
import type { SessionBlock } from "./labels";

const it_ = (id: string, block: SessionBlock, position: number, duration_min = 10) => ({
  id,
  block,
  position,
  duration_min,
});

const ids = (list: { id: string }[]) => list.map((i) => i.id);

describe("sortByBlock", () => {
  it("ordena por parte e depois por posição", () => {
    const list = [it_("c", "final", 0), it_("b", "fundamental", 5), it_("a", "inicial", 9)];
    expect(ids(sortByBlock(list))).toEqual(["a", "b", "c"]);
  });
});

describe("groupByBlock", () => {
  it("devolve sempre as 3 partes com os minutos somados", () => {
    const g = groupByBlock([it_("a", "inicial", 0, 15), it_("b", "fundamental", 1, 20)]);
    expect(g.map((x) => [x.block, x.minutes, x.items.length])).toEqual([
      ["inicial", 15, 1],
      ["fundamental", 20, 1],
      ["final", 0, 0],
    ]);
  });
});

describe("moveItem", () => {
  const list = [it_("a", "inicial", 0), it_("b", "fundamental", 1), it_("c", "fundamental", 2)];

  it("troca com o vizinho dentro da mesma parte", () => {
    const next = moveItem(list, "c", -1)!;
    expect(ids(next)).toEqual(["a", "c", "b"]);
    expect(next.map((i) => i.position)).toEqual([0, 1, 2]);
  });

  it("no início da parte, sobe para o fim da parte anterior", () => {
    const next = moveItem(list, "b", -1)!;
    expect(next.find((i) => i.id === "b")!.block).toBe("inicial");
    expect(ids(next)).toEqual(["a", "b", "c"]);
  });

  it("no fim da parte, desce para o início da seguinte (mesmo vazia)", () => {
    const next = moveItem(list, "c", 1)!;
    expect(next.find((i) => i.id === "c")!.block).toBe("final");
  });

  it("não sai da primeira nem da última parte", () => {
    expect(moveItem(list, "a", -1)).toBeNull();
    expect(moveItem([it_("z", "final", 0)], "z", 1)).toBeNull();
  });
});

describe("setItemBlock", () => {
  it("põe o item no fim da parte escolhida", () => {
    const list = [it_("a", "inicial", 0), it_("b", "fundamental", 1), it_("c", "final", 2)];
    const next = setItemBlock(list, "c", "inicial");
    expect(ids(next)).toEqual(["a", "c", "b"]);
    expect(next[1].block).toBe("inicial");
    expect(next.map((i) => i.position)).toEqual([0, 1, 2]);
  });
});
