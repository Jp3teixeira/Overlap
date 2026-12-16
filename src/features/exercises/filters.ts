import { EXERCISE_TAGS, type ExerciseTag } from "./labels";

// Filtros da biblioteca, guardados nos search params do URL
// (?q=…&tags=posse,transicoes&jog=10&ordem=usados&arq=1).
// Funções puras, para testar sem browser nem base de dados.

export const SORTS = ["az", "usados", "recentes"] as const;
export type ExerciseSort = (typeof SORTS)[number];
export const SORT_LABEL: Record<ExerciseSort, string> = {
  az: "A–Z",
  usados: "Mais usados",
  recentes: "Novos",
};

export type ExerciseFilters = {
  q: string;
  tags: ExerciseTag[];
  archived: boolean;
  /** Mostrar só os que dão para este número de jogadores. */
  players?: number | null;
  sort?: ExerciseSort;
};

type Param = string | string[] | undefined;
const first = (v: Param) => (Array.isArray(v) ? v[0] : v);

/** Lê os search params de forma segura: etiquetas inválidas desaparecem, texto fica aparado. */
export function parseFilters(params: {
  q?: Param;
  tags?: Param;
  arq?: Param;
  jog?: Param;
  ordem?: Param;
}): ExerciseFilters {
  const wanted = (first(params.tags) ?? "").split(",");
  const players = Number(first(params.jog));
  const sort = first(params.ordem);
  return {
    q: (first(params.q) ?? "").trim().slice(0, 80),
    tags: EXERCISE_TAGS.filter((t) => wanted.includes(t)),
    archived: first(params.arq) === "1",
    players: Number.isInteger(players) && players >= 1 && players <= 40 ? players : null,
    sort: SORTS.includes(sort as ExerciseSort) ? (sort as ExerciseSort) : "az",
  };
}

/** O inverso: "/exercicios?q=…". Sem filtros devolve só o caminho. */
export function filtersToUrl(f: ExerciseFilters): string {
  const sp = new URLSearchParams();
  if (f.q.trim()) sp.set("q", f.q.trim());
  if (f.tags.length) sp.set("tags", f.tags.join(","));
  if (f.players) sp.set("jog", String(f.players));
  if (f.sort && f.sort !== "az") sp.set("ordem", f.sort);
  if (f.archived) sp.set("arq", "1");
  const qs = sp.toString();
  return qs ? `/exercicios?${qs}` : "/exercicios";
}

/** Minúsculas e sem acentos: "Receção" e "rececao" encontram-se. */
export const normalizeText = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export type Usage = { count: number; last: string | null };

type Filterable = {
  name: string;
  tags: ExerciseTag[];
  min_players: number | null;
  max_players: number | null;
  created_at: string;
  search_text?: string;
};

/**
 * Aplica pesquisa (sem acentos, em todas as palavras), etiquetas (qualquer uma), jogadores
 * e ordenação. Feito no servidor sobre a biblioteca da equipa (são dezenas de exercícios).
 */
export function applyFilters<T extends Filterable & { id: string }>(
  list: T[],
  f: ExerciseFilters,
  usage: Map<string, Usage> = new Map(),
): T[] {
  const words = normalizeText(f.q).split(/\s+/).filter(Boolean);
  const out = list.filter((e) => {
    if (f.tags.length && !e.tags.some((t) => f.tags.includes(t))) return false;
    if (f.players) {
      if (e.min_players !== null && f.players < e.min_players) return false;
      if (e.max_players !== null && f.players > e.max_players) return false;
    }
    if (words.length) {
      const hay = normalizeText(`${e.name} ${e.search_text ?? ""}`);
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  const byName = (a: T, b: T) => a.name.localeCompare(b.name, "pt");
  if (f.sort === "usados") {
    out.sort(
      (a, b) => (usage.get(b.id)?.count ?? 0) - (usage.get(a.id)?.count ?? 0) || byName(a, b),
    );
  } else if (f.sort === "recentes") {
    out.sort((a, b) => b.created_at.localeCompare(a.created_at) || byName(a, b));
  } else {
    out.sort(byName);
  }
  return out;
}

/** "Usado 6× · último qua, 17 dez", "Ainda não usado". */
export function formatUsage(u: Usage | undefined, formatDay: (iso: string) => string): string {
  if (!u || u.count === 0) return "Ainda não usado";
  return u.last ? `Usado ${u.count}× · último ${formatDay(u.last)}` : `Planeado ${u.count}×`;
}

/**
 * Texto de pesquisa → padrão para `ilike`. Tira os caracteres que o PostgREST usa na
 * sintaxe de filtros (vírgulas, parênteses, * e \) e os que o LIKE trata como curingas (% e _),
 * para a pesquisa nunca partir nem dar resultados estranhos.
 */
export function searchPattern(q: string): string | null {
  const clean = q
    .replace(/[%_,()*\\"]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean ? `%${clean}%` : null;
}

/** "6+" (mínimo de jogadores) ou "" se não há dados. */
export function formatPlayers(min: number | null, max: number | null = null): string {
  if (min !== null && max !== null) return min === max ? `${min}` : `${min}–${max}`;
  if (min !== null) return `${min}+`;
  return max !== null ? `até ${max}` : "";
}

/** "3 min × 3", "3 min", "3 séries" ou "" se não há dados. */
export function formatDuration(minutes: number | null, series: number | null): string {
  if (minutes !== null)
    return series && series > 1 ? `${minutes} min × ${series}` : `${minutes} min`;
  return series && series > 1 ? `${series} séries` : "";
}

/** "30 s", "1 min", "1 min 30 s" ou "" se não há dados. */
export function formatRest(seconds: number | null): string {
  if (seconds === null) return "";
  if (seconds < 60) return `${seconds} s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
}

const VARIANT_SUFFIX = " (variante)";

/** Nome da cópia ao duplicar, sempre dentro do limite de 80 caracteres da base de dados. */
export function variantName(name: string): string {
  return `${name.slice(0, 80 - VARIANT_SUFFIX.length).trimEnd()}${VARIANT_SUFFIX}`;
}
