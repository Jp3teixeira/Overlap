import type { Diagram } from "@/features/exercises/diagram";
import type { ExerciseTag } from "@/features/exercises/labels";
import type { SessionBlock, SessionStatus } from "./labels";

// Escritos à mão a partir da migração 0001 (training_sessions e training_session_exercises).

export type SessionListItem = {
  id: string;
  session_date: string;
  start_time: string | null;
  target_duration_min: number | null;
  objectives: string | null;
  status: SessionStatus;
  /** Soma dos minutos dos itens. */
  total_min: number;
  item_count: number;
  /** Nomes dos itens pela ordem do treino (para o histórico mostrar o que se fez). */
  item_names: string[];
};

export type SessionRow = {
  id: string;
  session_date: string;
  start_time: string | null;
  target_duration_min: number | null;
  objectives: string | null;
  expected_players: number | null;
  space: string | null;
  notes: string | null;
  post_notes: string | null;
  status: SessionStatus;
  updated_at: string;
  /** Token do link só de leitura. Nulo = não partilhado. */
  share_token: string | null;
  /** Nome (na equipa) de quem mexeu por último. Nulo se não se souber. */
  updated_by_name: string | null;
};

/** O que a ficha do treino precisa de saber do exercício da biblioteca. */
export type ItemExercise = {
  id: string;
  name: string;
  tags: ExerciseTag[];
  diagram: Diagram | null;
  equipment: string | null;
  is_archived: boolean;
};

export type SessionItemView = {
  id: string;
  position: number;
  block: SessionBlock;
  duration_min: number;
  notes: string | null;
  /** Título livre quando não há exercício da biblioteca. */
  custom_title: string | null;
  exercise: ItemExercise | null;
};
