import type { Metadata } from "next";
import { Suspense } from "react";
import { OverlapMark } from "@/components/overlap-mark";
import { TimeBar } from "@/components/time-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { ExerciseTexts } from "@/features/exercises/components/exercise-texts";
import { PitchDiagram } from "@/features/exercises/components/pitch-diagram";
import { formationLabel } from "@/features/exercises/diagram";
import { formatPlayers } from "@/features/exercises/filters";
import { TAG_LABEL } from "@/features/exercises/labels";
import { groupByBlock } from "@/features/training/blocks";
import { BLOCK_LABEL } from "@/features/training/labels";
import { mergeMaterial } from "@/features/training/minutes";
import { getSharedSession } from "@/features/training/queries";
import { formatDayLong, formatTime } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Treino partilhado",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Vista só de leitura de um treino partilhado por link. Abre sem conta.
export default function SharedSessionPage({ params }: PageProps<"/p/[token]">) {
  return (
    <main className="mx-auto max-w-2xl px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-16">
      <p className="text-muted-foreground mb-6 flex items-center gap-2 text-[13px]">
        <OverlapMark className="text-primary h-4 w-6" />
        Treino partilhado no Overlap · só de leitura
      </p>
      <Suspense fallback={<SharedSkeleton />}>
        <SharedData params={params} />
      </Suspense>
    </main>
  );
}

async function SharedData({ params }: Pick<PageProps<"/p/[token]">, "params">) {
  const { token } = await params;
  const { team_name, session, items } = await getSharedSession(token);
  const total = items.reduce((sum, i) => sum + i.duration_min, 0);
  const material = mergeMaterial(items.map((i) => i.exercise?.equipment));
  const facts = [
    {
      label: "Duração",
      value: `${total}${session.target_duration_min ? `/${session.target_duration_min}` : ""} min`,
    },
    { label: "Jogadores", value: session.expected_players ? String(session.expected_players) : "" },
    { label: "Espaço", value: session.space ?? "" },
  ].filter((f) => f.value);
  const groups = groupByBlock(items);
  const numberOf = new Map(groups.flatMap((b) => b.items).map((i, n) => [i.id, n + 1]));

  return (
    <>
      <title>{`Treino ${formatDayLong(session.session_date)} · Overlap`}</title>
      <header className="mb-6">
        <p className="text-muted-foreground text-[15px]">{team_name}</p>
        <h1 className="text-[26px] leading-[30px] font-[650] tracking-tight">
          {formatDayLong(session.session_date)}
          {session.start_time ? `, ${formatTime(session.start_time)}` : ""}
        </h1>
        <dl className="bg-border border-border mt-4 grid auto-cols-fr grid-flow-col gap-px overflow-hidden rounded-lg border">
          {facts.map((f) => (
            <div key={f.label} className="bg-card px-3 py-2.5">
              <dt className="text-muted-foreground text-[13px]">{f.label}</dt>
              <dd className="text-[17px] leading-6 font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>
        {session.objectives && (
          <section className="mt-5">
            <h2 className="text-muted-foreground mb-1 text-sm font-semibold">Objetivo</h2>
            <p className="text-[17px] leading-[25px] whitespace-pre-wrap">{session.objectives}</p>
          </section>
        )}
        {session.notes && (
          <section className="mt-5">
            <h2 className="text-muted-foreground mb-1 text-sm font-semibold">Notas</h2>
            <p className="text-[17px] leading-[25px] whitespace-pre-wrap">{session.notes}</p>
          </section>
        )}
      </header>

      {items.length > 0 && (
        <div className="border-border bg-card mb-6 rounded-lg border px-4 py-3">
          <TimeBar items={items} targetMin={session.target_duration_min} />
        </div>
      )}

      <div className="flex flex-col gap-8">
        {groups.map(({ block, items: list, minutes }) =>
          list.length === 0 ? null : (
            <section key={block}>
              <h2 className="mb-3 flex items-baseline justify-between text-xl font-semibold">
                {BLOCK_LABEL[block]}
                <span className="text-muted-foreground text-[15px] font-normal tabular-nums">
                  {minutes} min
                </span>
              </h2>
              <ol className="flex flex-col gap-4">
                {list.map((item) => {
                  const ex = item.exercise;
                  const meta = ex
                    ? [
                        formationLabel(ex.diagram),
                        formatPlayers(ex.min_players, ex.max_players)
                          ? `${formatPlayers(ex.min_players, ex.max_players)} jogadores`
                          : "",
                        ex.space,
                        ex.tags.map((t) => TAG_LABEL[t]).join(", "),
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : "Item livre";
                  return (
                    <li
                      key={item.id}
                      className="border-border bg-card overflow-hidden rounded-lg border"
                    >
                      <div className="flex items-start gap-3 px-4 pt-4">
                        <span className="text-muted-foreground w-5 shrink-0 pt-0.5 text-[15px] font-semibold tabular-nums">
                          {numberOf.get(item.id)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[17px] leading-6 font-semibold">
                            {ex?.name ?? item.custom_title ?? "Item"}
                          </h3>
                          <p className="text-muted-foreground mt-0.5 text-[13px]">{meta}</p>
                        </div>
                        <span className="shrink-0 text-[17px] font-semibold tabular-nums">
                          {item.duration_min}′
                        </span>
                      </div>
                      {item.notes && (
                        <p className="bg-secondary text-secondary-foreground mx-4 mt-3 rounded-md px-3 py-2 text-[15px] leading-[22px] whitespace-pre-wrap">
                          {item.notes}
                        </p>
                      )}
                      {ex?.diagram && (
                        <div className="mt-3 px-4">
                          <PitchDiagram
                            diagram={ex.diagram}
                            className="mx-auto max-h-[420px] w-full rounded-md"
                            role="img"
                            aria-label={`Campo do exercício ${ex.name}`}
                          />
                        </div>
                      )}
                      {ex && (
                        <div className="px-4 pt-4">
                          <ExerciseTexts exercise={ex} headingLevel="h4" />
                        </div>
                      )}
                      <div className="pb-4" />
                    </li>
                  );
                })}
              </ol>
            </section>
          ),
        )}
      </div>

      {material.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 text-xl font-semibold">Material</h2>
          <ul className="flex flex-wrap gap-2">
            {material.map((m) => (
              <li
                key={m}
                className="border-border bg-card rounded-full border px-3 py-1 text-[15px]"
              >
                {m}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function SharedSkeleton() {
  return (
    <div aria-busy aria-label="A carregar">
      <Skeleton className="mb-2 h-8 w-2/3" />
      <Skeleton className="mb-6 h-16 w-full" />
      <Skeleton className="mb-4 h-64 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
