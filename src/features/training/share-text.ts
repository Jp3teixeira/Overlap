import { formatDayLong, formatTime } from "@/lib/dates";
import { groupByBlock } from "./blocks";
import { BLOCK_LABEL, type SessionBlock } from "./labels";
import { mergeMaterial } from "./minutes";

type ShareSession = {
  session_date: string;
  start_time: string | null;
  target_duration_min: number | null;
  objectives: string | null;
  expected_players: number | null;
  space: string | null;
};

type ShareItem = {
  block: SessionBlock;
  duration_min: number;
  notes: string | null;
  custom_title: string | null;
  exercise: { name: string; equipment: string | null } | null;
};

/**
 * O treino em texto simples, para colar no WhatsApp: dia, objetivo, as partes com os
 * exercícios e minutos, as notas e o material. *negrito* é o do WhatsApp.
 */
export function sessionShareText(session: ShareSession, items: ShareItem[], link?: string): string {
  const total = items.reduce((sum, i) => sum + i.duration_min, 0);
  const head = [formatDayLong(session.session_date), formatTime(session.start_time)]
    .filter(Boolean)
    .join(", ");
  const facts = [
    `${total}${session.target_duration_min ? `/${session.target_duration_min}` : ""} min`,
    session.expected_players ? `${session.expected_players} jogadores` : "",
    session.space ?? "",
  ]
    .filter(Boolean)
    .join(" · ");

  const lines = [`*Treino · ${head}*`, facts];
  if (session.objectives) lines.push("", `Objetivo: ${session.objectives}`);

  let n = 0;
  for (const { block, items: list, minutes } of groupByBlock(items)) {
    if (list.length === 0) continue;
    lines.push("", `*${BLOCK_LABEL[block]}* (${minutes} min)`);
    for (const i of list) {
      n += 1;
      lines.push(`${n}. ${i.exercise?.name ?? i.custom_title ?? "Item"} · ${i.duration_min}′`);
      if (i.notes) lines.push(`   ${i.notes.replace(/\n+/g, " ")}`);
    }
  }

  const material = mergeMaterial(items.map((i) => i.exercise?.equipment));
  if (material.length) lines.push("", `Material: ${material.join(", ")}`);
  if (link) lines.push("", link);
  return lines.join("\n");
}
