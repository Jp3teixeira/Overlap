import { EXERCISE_SECTIONS, type ExerciseSectionKey } from "../sections";

/** Os textos do exercício, pela ordem de leitura. Só aparecem os que têm conteúdo. */
export function ExerciseTexts({
  exercise,
  headingLevel = "h2",
}: {
  exercise: Partial<Record<ExerciseSectionKey, string | null>>;
  headingLevel?: "h2" | "h3" | "h4";
}) {
  const Heading = headingLevel;
  const filled = EXERCISE_SECTIONS.filter((s) => exercise[s.key]?.trim());
  if (filled.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      {filled.map((s) => (
        <section key={s.key}>
          <Heading className="text-muted-foreground mb-1 text-sm font-semibold">{s.label}</Heading>
          <p className="text-[16px] leading-[24px] whitespace-pre-wrap">{exercise[s.key]}</p>
        </section>
      ))}
    </div>
  );
}
