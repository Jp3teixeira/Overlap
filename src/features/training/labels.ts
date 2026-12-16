// Tem de bater certo com o enum public.session_status (migração 0001).

export const SESSION_STATUSES = ["planeado", "realizado", "cancelado"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const STATUS_LABEL: Record<SessionStatus, string> = {
  planeado: "Planeado",
  realizado: "Realizado",
  cancelado: "Cancelado",
};

/** Duração alvo sugerida para um treino novo. */
export const DEFAULT_TARGET_MIN = 60;

// Tem de bater certo com o enum public.session_block (migração 0006).
export const SESSION_BLOCKS = ["inicial", "fundamental", "final"] as const;
export type SessionBlock = (typeof SESSION_BLOCKS)[number];

export const BLOCK_LABEL: Record<SessionBlock, string> = {
  inicial: "Parte inicial",
  fundamental: "Parte fundamental",
  final: "Parte final",
};

/** Etiqueta curta para escolhas lado a lado. */
export const BLOCK_SHORT: Record<SessionBlock, string> = {
  inicial: "Inicial",
  fundamental: "Fundamental",
  final: "Final",
};
