"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid, Plus, Search } from "lucide-react";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { Input, fieldBase } from "@/components/ui/input";
import { formatDayShort } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { formationLabel } from "../diagram";
import {
  filtersToUrl,
  formatPlayers,
  formatUsage,
  SORT_LABEL,
  SORTS,
  type ExerciseFilters,
  type ExerciseSort,
} from "../filters";
import { EXERCISE_TAGS, TAG_LABEL, type ExerciseTag } from "../labels";
import type { ExerciseListItem } from "../types";
import { PitchDiagram } from "./pitch-diagram";

const PLAYER_OPTIONS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22];

/**
 * Biblioteca: pesquisa, jogadores, ordem e etiquetas; cartões com o campo em grande e
 * quantas vezes cada exercício já foi usado. Os filtros vivem no URL (a lista vem já
 * filtrada do servidor); o texto escrito é local e só vai para o URL passado um instante.
 */
export function ExerciseBrowser({
  exercises,
  filters,
  canEdit,
  hasAny,
}: {
  exercises: ExerciseListItem[];
  filters: ExerciseFilters;
  canEdit: boolean;
  /** Existe pelo menos um exercício não arquivado na equipa (distingue "vazio" de "sem resultados"). */
  hasAny: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState(filters.q);
  const { q, archived, players, sort } = filters;
  const tagsKey = filters.tags.join(",");

  useEffect(() => {
    if (text.trim() === q) return;
    const t = setTimeout(() => {
      const tags = EXERCISE_TAGS.filter((x) => tagsKey.split(",").includes(x));
      router.replace(filtersToUrl({ q: text, tags, archived, players, sort }), { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [text, q, tagsKey, archived, players, sort, router]);

  function go(next: Partial<ExerciseFilters>) {
    router.replace(filtersToUrl({ ...filters, q: text, ...next }), { scroll: false });
  }

  function toggleTag(tag: ExerciseTag) {
    go({
      tags: filters.tags.includes(tag)
        ? filters.tags.filter((t) => t !== tag)
        : [...filters.tags, tag],
    });
  }

  const filtering = Boolean(filters.q || filters.tags.length || filters.players);

  return (
    <>
      <div className="mb-3 flex gap-2">
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2"
          />
          <Input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Procurar exercício"
            aria-label="Procurar exercício"
            className="pl-10"
          />
        </div>
        <label className="sr-only" htmlFor="ex-players">
          Jogadores
        </label>
        <select
          id="ex-players"
          value={filters.players ?? ""}
          onChange={(e) => go({ players: e.target.value ? Number(e.target.value) : null })}
          className={cn(fieldBase, "h-11 w-[8.5rem] shrink-0 pr-2")}
        >
          <option value="">Jogadores</option>
          {PLAYER_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {n} jogadores
            </option>
          ))}
        </select>
        {canEdit && (
          <Button asChild className="hidden lg:inline-flex">
            <Link href="/exercicios/novo">
              <Plus />
              Novo exercício
            </Link>
          </Button>
        )}
      </div>

      <div className="mb-3">
        <Segmented
          aria-label="Ordenar"
          options={SORTS.map((x) => ({ value: x, label: SORT_LABEL[x] }))}
          value={filters.sort ?? "az"}
          onChange={(v: ExerciseSort) => go({ sort: v })}
        />
      </div>

      <div
        role="group"
        aria-label="Filtrar por etiqueta"
        className="-mx-4 mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {EXERCISE_TAGS.map((tag) => (
          <div key={tag} className="shrink-0">
            <Chip selected={filters.tags.includes(tag)} onClick={() => toggleTag(tag)}>
              {TAG_LABEL[tag]}
            </Chip>
          </div>
        ))}
      </div>

      {exercises.length === 0 ? (
        !hasAny && !filters.archived && !filtering ? (
          <EmptyState
            message="A biblioteca está vazia. Cria o primeiro exercício: desenha o campo e explica como funciona, para qualquer treinador o poder dar."
            action={
              canEdit && (
                <Button asChild>
                  <Link href="/exercicios/novo">
                    <Plus />
                    Novo exercício
                  </Link>
                </Button>
              )
            }
          />
        ) : (
          <EmptyState
            message={
              filters.archived
                ? "Não há exercícios arquivados."
                : "Nenhum exercício encontrado. Experimenta tirar um filtro."
            }
          />
        )
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {exercises.map((e) => (
            <li key={e.id}>
              <ExerciseCard exercise={e} />
            </li>
          ))}
        </ul>
      )}

      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground mt-3"
        onClick={() => go({ archived: !filters.archived })}
      >
        {filters.archived ? "Voltar à biblioteca" : "Ver arquivados"}
      </Button>

      {canEdit && (
        <Button
          asChild
          size="icon"
          className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-30 size-14 rounded-2xl shadow-lg lg:hidden"
        >
          <Link href="/exercicios/novo" aria-label="Novo exercício">
            <Plus className="!size-6" />
          </Link>
        </Button>
      )}
    </>
  );
}

/** Cartão da biblioteca: o campo em grande, o nome e o que interessa para escolher. */
function ExerciseCard({ exercise: e }: { exercise: ExerciseListItem }) {
  const meta = [
    formationLabel(e.diagram),
    formatPlayers(e.min_players, e.max_players)
      ? `${formatPlayers(e.min_players, e.max_players)} jog.`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const used = (e.use_count ?? 0) > 0;
  return (
    <Link
      href={`/exercicios/${e.id}`}
      className="border-border bg-card focus-visible:ring-ring active:bg-muted flex h-full flex-col overflow-hidden rounded-lg border outline-none focus-visible:ring-2"
    >
      <span className="bg-muted grid aspect-[3/2] place-items-center overflow-hidden">
        {e.diagram ? (
          <PitchDiagram diagram={e.diagram} className="h-full w-full" aria-hidden />
        ) : (
          <LayoutGrid aria-hidden className="text-muted-foreground size-6" />
        )}
      </span>
      <span className="flex flex-1 flex-col gap-0.5 px-3 pt-2 pb-2.5">
        <span className="line-clamp-2 text-[15px] leading-5 font-semibold">{e.name}</span>
        <span className="text-muted-foreground line-clamp-1 text-[13px] leading-[18px]">
          {meta || e.tags.map((t) => TAG_LABEL[t]).join(", ")}
        </span>
        <span
          className={cn(
            "mt-auto pt-1 text-[12px] leading-4",
            used ? "text-foreground/80" : "text-muted-foreground",
          )}
        >
          {formatUsage(
            { count: e.use_count ?? 0, last: e.last_used ?? null },
            formatDayShort,
          ).replace(/ · último /, " · ")}
        </span>
      </span>
    </Link>
  );
}
