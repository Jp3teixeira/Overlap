import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { todayISO } from "@/lib/dates";
import { uuid } from "@/lib/schema-helpers";
import { signMediaUrls } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTeam } from "@/lib/team";
import { applyFilters, type ExerciseFilters, type Usage } from "./filters";
import type { ExerciseListItem, ExerciseRow } from "./types";

// Leituras da biblioteca. Ler cookies ⇒ chamar só dentro de um <Suspense>.

const LIST_COLUMNS =
  "id, name, tags, duration_min, series, rest_seconds, min_players, max_players, is_archived, diagram, created_at";
const DETAIL_COLUMNS = `${LIST_COLUMNS}, team_id, description, objectives, success_criteria, organization, coaching_points, space, equipment, rules, variants, image_path`;

type UsageRow = { exercise_id: string; session_id: string; session_date: string };

/**
 * Onde cada exercício foi usado (treinos não cancelados), do mais recente para o mais antigo.
 * Memorizado por pedido: a lista e a ficha usam a mesma leitura.
 */
const usageRows = cache(async function usageRows(teamId: string): Promise<UsageRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("training_session_exercises")
    .select("exercise_id, session_id, session:training_sessions!inner(session_date, status)")
    .eq("team_id", teamId)
    .not("exercise_id", "is", null);
  if (error) throw new Error(`usageRows: ${error.message}`);
  const rows = (data ?? []) as unknown as {
    exercise_id: string;
    session_id: string;
    session: { session_date: string; status: string } | null;
  }[];
  return rows
    .filter((r) => r.session && r.session.status !== "cancelado")
    .map((r) => ({
      exercise_id: r.exercise_id,
      session_id: r.session_id,
      session_date: r.session!.session_date,
    }))
    .sort((a, b) => b.session_date.localeCompare(a.session_date));
});

/** Por exercício: quantas vezes entrou num treino e a última vez (até hoje). */
export async function getExerciseUsage(): Promise<Map<string, Usage>> {
  const team = await getCurrentTeam();
  const today = todayISO();
  const usage = new Map<string, Usage>();
  for (const r of await usageRows(team.id)) {
    const u = usage.get(r.exercise_id) ?? { count: 0, last: null };
    u.count += 1;
    if (r.session_date <= today && (!u.last || r.session_date > u.last)) u.last = r.session_date;
    usage.set(r.exercise_id, u);
  }
  return usage;
}

/** Treinos onde o exercício entrou (os 8 mais recentes), para a ficha. */
export async function getExerciseHistory(
  exerciseId: string,
): Promise<{ total: number; sessions: { id: string; session_date: string }[] }> {
  const team = await getCurrentTeam();
  const rows = (await usageRows(team.id)).filter((r) => r.exercise_id === exerciseId);
  const seen = new Set<string>();
  const sessions = rows
    .filter((r) => !seen.has(r.session_id) && seen.add(r.session_id))
    .map((r) => ({ id: r.session_id, session_date: r.session_date }));
  return { total: rows.length, sessions: sessions.slice(0, 8) };
}

/**
 * Biblioteca filtrada: pesquisa sem acentos (nome e textos), etiquetas, jogadores e ordem.
 * Cada exercício vem com o uso (quantas vezes, última vez) para se ver o que já se repetiu.
 */
export async function listExercises(filters: ExerciseFilters): Promise<ExerciseListItem[]> {
  const team = await getCurrentTeam();
  const supabase = await createClient();

  const [{ data, error }, usage] = await Promise.all([
    supabase
      .from("exercises")
      .select(`${LIST_COLUMNS}, description, organization, rules`)
      .eq("team_id", team.id)
      .eq("is_archived", filters.archived),
    getExerciseUsage(),
  ]);
  if (error) throw new Error(`listExercises: ${error.message}`);

  const rows = (
    (data ?? []) as (ExerciseListItem & {
      description: string | null;
      organization: string | null;
      rules: string | null;
    })[]
  ).map(({ description, organization, rules, ...e }) => ({
    ...e,
    search_text: [description, organization, rules].filter(Boolean).join(" "),
  }));

  return applyFilters(rows, filters, usage).map(({ search_text: _s, ...e }) => {
    void _s;
    const u = usage.get(e.id);
    return { ...e, use_count: u?.count ?? 0, last_used: u?.last ?? null };
  });
}

/** Ficha de um exercício. Id inválido, de outra equipa ou inexistente → 404. */
export async function getExercise(id: string): Promise<ExerciseRow> {
  if (!uuid.safeParse(id).success) notFound();
  const team = await getCurrentTeam();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exercises")
    .select(DETAIL_COLUMNS)
    .eq("id", id)
    .eq("team_id", team.id)
    .maybeSingle();
  if (error) throw new Error(`getExercise: ${error.message}`);
  if (!data) notFound();
  const row = data as Omit<ExerciseRow, "image_url">;
  const urls = await signMediaUrls(row.image_path ? [row.image_path] : []);
  return { ...row, image_url: row.image_path ? (urls.get(row.image_path) ?? null) : null };
}
