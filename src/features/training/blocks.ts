import { SESSION_BLOCKS, type SessionBlock } from "./labels";

// Partes do treino: ordem, agrupamento e mudanças de ordem. Funções puras (testadas).

export const BLOCK_ORDER: Record<SessionBlock, number> = { inicial: 0, fundamental: 1, final: 2 };

type Placed = { block: SessionBlock; position: number };

/** Ordem do treino: primeiro a parte, depois a posição. */
export function sortByBlock<T extends Placed>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => BLOCK_ORDER[a.block] - BLOCK_ORDER[b.block] || a.position - b.position,
  );
}

/** As 3 partes, cada uma com os seus itens (já ordenados) e os minutos somados. */
export function groupByBlock<T extends { block: SessionBlock; duration_min: number }>(items: T[]) {
  return SESSION_BLOCKS.map((block) => {
    const list = items.filter((i) => i.block === block);
    return { block, items: list, minutes: list.reduce((sum, i) => sum + i.duration_min, 0) };
  });
}

/**
 * Sobe (-1) ou desce (+1) um item. Dentro da parte troca com o vizinho; no limite da parte
 * passa para a parte ao lado (no fim dela, ou no início). Devolve a lista nova, já com
 * `position` e `block` atualizados, ou null se não houver para onde ir.
 */
export function moveItem<T extends Placed & { id: string }>(
  items: T[],
  id: string,
  dir: -1 | 1,
): T[] | null {
  const ordered = sortByBlock(items);
  const index = ordered.findIndex((i) => i.id === id);
  if (index < 0) return null;
  const item = ordered[index];
  const neighbour = ordered[index + dir];
  const blockIndex = BLOCK_ORDER[item.block];

  let next: T[];
  if (neighbour && neighbour.block === item.block) {
    next = [...ordered];
    [next[index], next[index + dir]] = [next[index + dir], next[index]];
  } else {
    const target = SESSION_BLOCKS[blockIndex + dir];
    if (!target) return null;
    // Muda de parte sem mudar de lugar na lista: fica no fim (a subir) ou no início (a descer).
    next = ordered.map((i) => (i.id === id ? { ...i, block: target } : i));
  }
  return next.map((i, position) => ({ ...i, position }));
}

/** Põe um item noutra parte, no fim dela. */
export function setItemBlock<T extends Placed & { id: string }>(
  items: T[],
  id: string,
  block: SessionBlock,
): T[] {
  const others = sortByBlock(items.filter((i) => i.id !== id));
  const item = items.find((i) => i.id === id);
  if (!item) return items;
  const at = others.filter((i) => BLOCK_ORDER[i.block] <= BLOCK_ORDER[block]).length;
  const next = [...others];
  next.splice(at, 0, { ...item, block });
  return next.map((i, position) => ({ ...i, position }));
}
