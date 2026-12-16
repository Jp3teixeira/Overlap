import "server-only";
import { notFound } from "next/navigation";
import { uuid } from "@/lib/schema-helpers";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTeam } from "@/lib/team";
import type { Diagram } from "@/features/exercises/diagram";
import type { ExerciseTag } from "@/features/exercises/labels";
import { sortByBlock } from "./blocks";
import type { SessionBlock } from "./labels";
import type { TimedItem } from "./minutes";
import type { SessionItemView, SessionListItem, SessionRow } from "./types";

// Leituras dos treinos. Ler cookies ⇒ chamar só dentro de um <Suspense>.

const LIST_COLUMNS = "id, session_date, start_time, target_duration_min, objectives, status";
const DETAIL_COLUMNS = `${LIST_COLUMNS}, expected_players, space, notes, post_notes, updated_at, updated_by, share_token`;
const ITEM_EXERCISE =
  "exercise:exercises!tse_exercise_fk(id, name, tags, diagram, equipment, is_archived)";

type ListRow = Omit<SessionListItem, "total_min" | "item_count" | "item_names">;
type Totals = { total_min: number; item_count: number; item_names: string[] };

/** Soma e contagem dos itens por treino (em lotes, para o URL do `in` não crescer sem limite). */
async function itemTotals(teamId: string, sessionIds: string[]) {
  const supabase = await createClient();
  const totals = new Map<string, Totals>();
  const chunks: string[][] = [];
  for (let i = 0; i < sessionIds.length; i += 50) chunks.push(sessionIds.slice(i, i + 50));

  const results = await Promise.all(
    chunks.map((ids) =>
      supabase
        .from("training_session_exercises")
        .select(
          "session_id, duration_min, block, position, custom_title, exercise:exercises!tse_exercise_fk(name)",
        )
        .eq("team_id", teamId)
        .in("session_id", ids)
        .order("position", { ascending: true }),
    ),
  );
  for (const { data, error } of results) {
    if (error) throw new Error(`itemTotals: ${error.message}`);
    const rows = (data ?? []) as unknown as {
      session_id: string;
      duration_min: number;
      block: SessionBlock;
      position: number;
      custom_title: string | null;
      exercise: { name: string } | null;
    }[];
    for (const r of sortByBlock(rows)) {
      const t = totals.get(r.session_id) ?? { total_min: 0, item_count: 0, item_names: [] };
      t.total_min += r.duration_min;
      t.item_count += 1;
      t.item_names.push(r.exercise?.name ?? r.custom_title ?? "Item");
      totals.set(r.session_id, t);
    }
  }
  return totals;
}

const withTotals = (rows: ListRow[], totals: Map<string, Totals>) =>
  rows.map((r) => ({
    ...r,
    ...(totals.get(r.id) ?? { total_min: 0, item_count: 0, item_names: [] }),
  }));

/** Todos os treinos (os 300 mais recentes). A separação em próximos/histórico é feita no cliente. */
export async function listSessions(): Promise<SessionListItem[]> {
  const team = await getCurrentTeam();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("training_sessions")
    .select(LIST_COLUMNS)
    .eq("team_id", team.id)
    .order("session_date", { ascending: false })
    .limit(300);
  if (error) throw new Error(`listSessions: ${error.message}`);
  const rows = (data ?? []) as ListRow[];
  return withTotals(
    rows,
    await itemTotals(
      team.id,
      rows.map((r) => r.id),
    ),
  );
}

/**
 * Treino com os seus itens (já com os dados dos exercícios, numa só ida à base de dados)
 * e o nome de quem mexeu por último. Id inválido ou de outra equipa → 404.
 */
export async function getSession(
  id: string,
): Promise<{ session: SessionRow; items: SessionItemView[] }> {
  if (!uuid.safeParse(id).success) notFound();
  const team = await getCurrentTeam();
  const supabase = await createClient();

  const [sessionRes, itemsRes, membersRes] = await Promise.all([
    supabase
      .from("training_sessions")
      .select(DETAIL_COLUMNS)
      .eq("id", id)
      .eq("team_id", team.id)
      .maybeSingle(),
    supabase
      .from("training_session_exercises")
      .select(`id, position, block, duration_min, notes, custom_title, ${ITEM_EXERCISE}`)
      .eq("team_id", team.id)
      .eq("session_id", id)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase.from("team_members").select("user_id, display_name").eq("team_id", team.id),
  ]);
  if (sessionRes.error) throw new Error(`getSession: ${sessionRes.error.message}`);
  if (itemsRes.error) throw new Error(`getSession/items: ${itemsRes.error.message}`);
  if (!sessionRes.data) notFound();

  const { updated_by, ...session } = sessionRes.data as Omit<SessionRow, "updated_by_name"> & {
    updated_by: string | null;
  };
  const members = (membersRes.data ?? []) as { user_id: string; display_name: string }[];
  const editor = updated_by ? members.find((m) => m.user_id === updated_by) : undefined;

  const items = sortByBlock((itemsRes.data ?? []) as unknown as SessionItemView[]);

  return {
    session: { ...session, updated_by_name: editor?.display_name ?? null },
    items,
  };
}

/** Para o Início: o próximo treino planeado (hoje conta). */
export async function getHomeSession(
  today: string,
): Promise<(Omit<SessionListItem, "item_names"> & { items: TimedItem[] }) | null> {
  const team = await getCurrentTeam();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("training_sessions")
    .select(LIST_COLUMNS)
    .eq("team_id", team.id)
    .eq("status", "planeado")
    .gte("session_date", today)
    .order("session_date", { ascending: true })
    .order("start_time", { ascending: true, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`getHomeSession: ${error.message}`);
  if (!data) return null;
  const row = data as ListRow;
  const { data: items, error: itemsError } = await supabase
    .from("training_session_exercises")
    .select("id, duration_min, block, position")
    .eq("team_id", team.id)
    .eq("session_id", row.id)
    .order("position", { ascending: true });
  if (itemsError) throw new Error(`getHomeSession items: ${itemsError.message}`);
  const timed = sortByBlock(
    (items ?? []) as (TimedItem & { block: SessionBlock; position: number })[],
  );
  return {
    ...row,
    total_min: timed.reduce((sum, i) => sum + i.duration_min, 0),
    item_count: timed.length,
    items: timed,
  };
}

export type SharedSession = {
  team_name: string;
  session: Pick<
    SessionRow,
    | "session_date"
    | "start_time"
    | "target_duration_min"
    | "objectives"
    | "expected_players"
    | "space"
    | "notes"
    | "status"
  >;
  items: {
    id: string;
    block: SessionBlock;
    duration_min: number;
    notes: string | null;
    custom_title: string | null;
    exercise: SharedExercise | null;
  }[];
};

export type SharedExercise = {
  name: string;
  tags: ExerciseTag[];
  diagram: Diagram | null;
  description: string | null;
  organization: string | null;
  objectives: string | null;
  coaching_points: string | null;
  success_criteria: string | null;
  rules: string | null;
  variants: string | null;
  space: string | null;
  equipment: string | null;
  min_players: number | null;
  max_players: number | null;
};

/** Treino aberto por link de partilha (sem conta). Token inválido ou desligado → 404. */
export async function getSharedSession(token: string): Promise<SharedSession> {
  if (!uuid.safeParse(token).success) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_shared_session", { p_token: token });
  if (error) throw new Error(`getSharedSession: ${error.message}`);
  if (!data) notFound();
  const shared = data as SharedSession;
  // Mesma ordem que na app: por parte e depois pela ordem que vem da base de dados.
  const ordered = sortByBlock(shared.items.map((i, position) => ({ ...i, position })));
  return { ...shared, items: ordered };
}
