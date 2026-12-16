// Os textos de um exercício, pela ordem em que se leem. É isto que deixa outro treinador
// perceber um exercício que não criou: como se monta, como funciona, as regras e o que pedir.

export const EXERCISE_SECTIONS = [
  {
    key: "organization",
    label: "Organização",
    hint: "Como se monta: espaço, equipas, onde começa cada um, material.",
    placeholder: "Ex.: quadrado 20x20 m; 4 contra 4 dentro, 2 apoios nas linhas; bolas no canto.",
  },
  {
    key: "description",
    label: "Como funciona",
    hint: "A dinâmica, passo a passo: quem começa, o que se procura, quando acaba.",
    placeholder: "Ex.: a equipa com bola procura 6 passes seguidos usando os apoios…",
  },
  {
    key: "rules",
    label: "Regras",
    hint: "Toques, pontuação, limites, rotações.",
    placeholder: "Ex.: máximo 2 toques; 6 passes = 1 ponto; troca a cada 2 min.",
  },
  {
    key: "objectives",
    label: "Objetivos",
    hint: "Para que serve: o comportamento que queres ver.",
    placeholder: "Ex.: dar linhas de passe; jogar para a frente quando possível.",
  },
  {
    key: "coaching_points",
    label: "Pontos de ensino",
    hint: "O que pedir e corrigir durante o exercício.",
    placeholder: "Ex.: corpo aberto ao receber; olhar antes de a bola chegar.",
  },
  {
    key: "success_criteria",
    label: "Critérios de sucesso",
    hint: "Como sabes que está a correr bem.",
    placeholder: "Ex.: 3 em cada 5 posses chegam aos 6 passes.",
  },
  {
    key: "variants",
    label: "Variantes e progressões",
    hint: "Como facilitar ou dificultar.",
    placeholder: "Ex.: mais fácil: 3 apoios. Mais difícil: 1 toque nos apoios.",
  },
] as const;

export type ExerciseSectionKey = (typeof EXERCISE_SECTIONS)[number]["key"];

/** O mínimo para outra pessoa perceber o exercício sem perguntar. */
export const CLARITY_KEYS = ["organization", "description", "rules"] as const;

/**
 * O que falta para o exercício se perceber sem o autor: desenho do campo + os 3 textos base.
 * Devolve os rótulos em falta (vazio = completo).
 */
export function missingForClarity(ex: {
  hasDiagram: boolean;
  organization: string | null;
  description: string | null;
  rules: string | null;
}): string[] {
  const missing: string[] = [];
  if (!ex.hasDiagram) missing.push("Campo");
  for (const key of CLARITY_KEYS) {
    if (!ex[key]?.trim()) missing.push(EXERCISE_SECTIONS.find((s) => s.key === key)!.label);
  }
  return missing;
}
