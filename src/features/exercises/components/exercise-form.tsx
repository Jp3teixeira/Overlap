"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, PenLine } from "lucide-react";
import { toast } from "sonner";
import { ChipGroup } from "@/components/chip";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { runAction } from "@/lib/run-action";
import { cn } from "@/lib/utils";
import { createExercise, updateExercise } from "../actions";
import { isDiagramEmpty, type Diagram } from "../diagram";
import { tagOptions, type ExerciseTag } from "../labels";
import { EXERCISE_SECTIONS, missingForClarity, type ExerciseSectionKey } from "../sections";
import type { ExerciseRow } from "../types";
import { DiagramEditorDialog } from "./diagram-editor-dialog";
import { ImageField } from "./image-field";
import { PitchDiagram } from "./pitch-diagram";

type Values = {
  name: string;
  tags: ExerciseTag[];
  diagram: Diagram | null;
  duration_min: string;
  series: string;
  rest_seconds: string;
  min_players: string;
  max_players: string;
  space: string;
  equipment: string;
} & Record<ExerciseSectionKey, string>;

const num = (n: number | null) => (n === null ? "" : String(n));

function fromExercise(e?: ExerciseRow): Values {
  return {
    name: e?.name ?? "",
    tags: e?.tags ?? [],
    diagram: e?.diagram ?? null,
    duration_min: num(e?.duration_min ?? null),
    series: num(e?.series ?? null),
    rest_seconds: num(e?.rest_seconds ?? null),
    min_players: num(e?.min_players ?? null),
    max_players: num(e?.max_players ?? null),
    space: e?.space ?? "",
    equipment: e?.equipment ?? "",
    organization: e?.organization ?? "",
    description: e?.description ?? "",
    rules: e?.rules ?? "",
    objectives: e?.objectives ?? "",
    coaching_points: e?.coaching_points ?? "",
    success_criteria: e?.success_criteria ?? "",
    variants: e?.variants ?? "",
  };
}

/** Os textos agrupados pelo que respondem. */
const GROUPS: { title: string; lead: string; keys: ExerciseSectionKey[] }[] = [
  {
    title: "Como funciona",
    lead: "O que outro treinador precisa para montar e pôr a funcionar sem te perguntar.",
    keys: ["organization", "description", "rules"],
  },
  {
    title: "Para o treinador",
    lead: "O que procurar e o que corrigir.",
    keys: ["objectives", "coaching_points", "success_criteria"],
  },
  {
    title: "Variantes",
    lead: "Para adaptar ao nível e ao número de jogadores.",
    keys: ["variants"],
  },
];

const SECTION = Object.fromEntries(EXERCISE_SECTIONS.map((s) => [s.key, s])) as Record<
  ExerciseSectionKey,
  (typeof EXERCISE_SECTIONS)[number]
>;

/**
 * Criar ou editar um exercício numa página própria (não num pop-up): o essencial, o campo
 * (desenhado em ecrã inteiro) e os textos que deixam outro treinador perceber o exercício.
 * Obrigatório só nome + etiqueta; um aviso diz o que ainda falta para se perceber.
 */
export function ExerciseForm({ exercise }: { exercise?: ExerciseRow }) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(() => fromExercise(exercise));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [drawing, setDrawing] = useState(false);
  const [pending, startTransition] = useTransition();
  const isEdit = Boolean(exercise);
  const backHref = exercise ? `/exercicios/${exercise.id}` : "/exercicios";

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  const missing = missingForClarity({
    hasDiagram: !isDiagramEmpty(values.diagram),
    organization: values.organization,
    description: values.description,
    rules: values.rules,
  });

  function save() {
    startTransition(async () => {
      // Envia sempre todos os campos: o schema repõe a null o que faltar.
      const input = { ...values, diagram: isDiagramEmpty(values.diagram) ? null : values.diagram };
      const result = exercise
        ? await runAction<unknown>(() => updateExercise(exercise.id, input))
        : await runAction<{ id: string }>(() => createExercise(input));
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.fieldErrors ? "Há campos por corrigir (a vermelho)." : result.error);
        return;
      }
      toast.success(isEdit ? "Exercício guardado" : "Exercício criado");
      const id = exercise?.id ?? (result.data as { id: string }).id;
      router.push(`/exercicios/${id}`);
    });
  }

  const numberField = (
    key: "duration_min" | "series" | "rest_seconds" | "min_players" | "max_players",
    label: string,
  ) => (
    <Field label={label} htmlFor={`ex-${key}`} error={errors[key]?.[0]}>
      <Input
        id={`ex-${key}`}
        inputMode="numeric"
        value={values[key]}
        onChange={(e) => set(key, e.target.value.replace(/[^\d]/g, ""))}
        aria-invalid={errors[key] ? true : undefined}
      />
    </Field>
  );

  return (
    <form
      className="pb-24"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <Link
        href={backHref}
        className="text-primary hit-44 mb-2 -ml-1.5 inline-flex h-9 items-center gap-0.5 rounded-md pr-2 text-[15px] font-medium"
      >
        <ChevronLeft className="size-5" strokeWidth={2} />
        {isEdit ? "Exercício" : "Exercícios"}
      </Link>
      <h1 className="mb-1 text-[26px] leading-[30px] font-[650] tracking-tight">
        {isEdit ? "Editar exercício" : "Novo exercício"}
      </h1>
      <p className="text-muted-foreground mb-6 text-[15px] leading-[22px]">
        Escreve-o como se fosse para outro treinador o dar amanhã.
      </p>

      <ClarityCard missing={missing} />

      <FormSection title="O essencial">
        <Field label="Nome" htmlFor="ex-name" error={errors.name?.[0]}>
          <Input
            id="ex-name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Ex.: Posse 4v4 com 2 apoios"
            maxLength={80}
            autoComplete="off"
            aria-invalid={errors.name ? true : undefined}
          />
        </Field>
        <Field label="Etiquetas" error={errors.tags?.[0]} hint="Uma ou mais. Servem para filtrar.">
          <ChipGroup
            aria-label="Etiquetas"
            options={tagOptions}
            value={values.tags}
            onChange={(v) => set("tags", v)}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          {numberField("min_players", "Jogadores (mín.)")}
          {numberField("max_players", "Jogadores (máx.)")}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {numberField("duration_min", "Duração (min)")}
          {numberField("series", "Séries")}
          {numberField("rest_seconds", "Descanso (s)")}
        </div>
        <Field label="Espaço" htmlFor="ex-space" error={errors.space?.[0]}>
          <Input
            id="ex-space"
            value={values.space}
            onChange={(e) => set("space", e.target.value)}
            placeholder="Ex.: 20x20 m"
            maxLength={80}
          />
        </Field>
        <Field label="Material" htmlFor="ex-equipment" error={errors.equipment?.[0]}>
          <Input
            id="ex-equipment"
            value={values.equipment}
            onChange={(e) => set("equipment", e.target.value)}
            placeholder="Ex.: 8 cones, 2 mini-balizas, coletes"
            maxLength={300}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Campo"
        lead="Um desenho explica a organização melhor do que um parágrafo."
      >
        {isDiagramEmpty(values.diagram) ? (
          <button
            type="button"
            onClick={() => setDrawing(true)}
            className="border-border text-muted-foreground active:bg-muted focus-visible:ring-ring flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-[15px] outline-none focus-visible:ring-2"
          >
            <PenLine className="text-primary size-6" aria-hidden />
            Desenhar o campo
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setDrawing(true)}
              className="focus-visible:ring-ring overflow-hidden rounded-lg outline-none focus-visible:ring-2"
              aria-label="Editar o desenho do campo"
            >
              <PitchDiagram
                diagram={values.diagram!}
                className="mx-auto max-h-[45dvh]"
                aria-hidden
              />
            </button>
            <Button type="button" variant="outline" onClick={() => setDrawing(true)}>
              <PenLine />
              Editar desenho
            </Button>
          </div>
        )}
        {errors.diagram?.[0] && <p className="text-destructive text-sm">{errors.diagram[0]}</p>}
      </FormSection>

      {GROUPS.map((g) => (
        <FormSection key={g.title} title={g.title} lead={g.lead}>
          {g.keys.map((key) => {
            const s = SECTION[key];
            return (
              <Field
                key={key}
                label={s.label}
                htmlFor={`ex-${key}`}
                error={errors[key]?.[0]}
                hint={s.hint}
              >
                <Textarea
                  id={`ex-${key}`}
                  value={values[key]}
                  onChange={(e) => set(key, e.target.value)}
                  placeholder={s.placeholder}
                  maxLength={key === "objectives" || key === "success_criteria" ? 1000 : 2000}
                  className="min-h-28"
                />
              </Field>
            );
          })}
        </FormSection>
      ))}

      {exercise ? (
        <FormSection title="Foto" lead="Do quadro ou de um esquema em papel (opcional).">
          <ImageField
            exerciseId={exercise.id}
            teamId={exercise.team_id}
            imageUrl={exercise.image_url}
          />
        </FormSection>
      ) : (
        <p className="text-muted-foreground mb-6 text-[13px]">
          Depois de criar, podes juntar uma foto do quadro ou de um esquema.
        </p>
      )}

      <div className="border-border bg-card/95 fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+3.5rem)] z-30 border-t px-4 py-3 backdrop-blur lg:bottom-0 lg:left-60">
        <div className="mx-auto flex max-w-[720px] items-center gap-3">
          <p className="text-muted-foreground hidden min-w-0 flex-1 truncate text-[13px] sm:block">
            {missing.length === 0
              ? "Pronto para outro treinador perceber."
              : `Falta: ${missing.join(", ")}`}
          </p>
          <Button type="button" variant="ghost" asChild className="max-sm:flex-1">
            <Link href={backHref}>Cancelar</Link>
          </Button>
          <Button type="submit" disabled={pending} className="max-sm:flex-[2]">
            {pending ? "A guardar…" : isEdit ? "Guardar" : "Criar exercício"}
          </Button>
        </div>
      </div>

      <DiagramEditorDialog
        open={drawing}
        onOpenChange={setDrawing}
        value={values.diagram}
        onChange={(d) => set("diagram", d)}
      />
    </form>
  );
}

function FormSection({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="text-xl leading-[26px] font-semibold">{title}</h2>
      {lead && <p className="text-muted-foreground mt-0.5 text-[15px] leading-[22px]">{lead}</p>}
      <div className="mt-3 flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** "Outro treinador percebe isto?": o que falta, sem bloquear a gravação. */
function ClarityCard({ missing }: { missing: string[] }) {
  const done = missing.length === 0;
  const all = ["Campo", "Organização", "Como funciona", "Regras"];
  return (
    <div
      className={cn(
        "mb-8 rounded-lg border px-4 py-3",
        done ? "border-success/40 bg-success/5" : "border-border bg-card",
      )}
    >
      <p className="text-[15px] font-semibold">
        {done ? "Outro treinador percebe este exercício" : "Para outro treinador perceber"}
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
        {all.map((label) => {
          const ok = !missing.includes(label);
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-1.5 text-[13px]",
                ok ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-4 place-items-center rounded-full border",
                  ok ? "border-success bg-success text-white" : "border-input",
                )}
                aria-hidden
              >
                {ok && <Check className="size-3" strokeWidth={3} />}
              </span>
              {label}
              <span className="sr-only">{ok ? " (feito)" : " (em falta)"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
