"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { SectionTitle } from "@/components/page-header";
import { TimeBar } from "@/components/time-bar";
import { Button } from "@/components/ui/button";
import { ExerciseThumb } from "@/features/exercises/components/exercise-thumb";
import { formationLabel } from "@/features/exercises/diagram";
import { TAG_LABEL } from "@/features/exercises/labels";
import type { ExerciseListItem } from "@/features/exercises/types";
import { runAction } from "@/lib/run-action";
import { cn } from "@/lib/utils";
import { removeSessionItem, reorderItems, updateSessionItem } from "../actions";
import { groupByBlock, moveItem, setItemBlock } from "../blocks";
import { BLOCK_LABEL, type SessionBlock } from "../labels";
import { mergeMaterial, targetNote } from "../minutes";
import type { SessionItemView } from "../types";
import { AddItemSheet } from "./add-item-sheet";
import { ItemSheet, type ItemPatch } from "./item-sheet";

/**
 * O plano do treino, como um mapa: barra de tempo, as 3 partes com os seus exercícios
 * e o material. Cada linha mostra só o que interessa para ler o treino; tocar abre a
 * folha do item (minutos, parte, nota, ordem). As mudanças aparecem logo e gravam a seguir.
 */
export function SessionPlan({
  sessionId,
  items,
  targetMin,
  library,
  canEdit,
}: {
  sessionId: string;
  items: SessionItemView[];
  targetMin: number | null;
  /** A biblioteca chega depois da página (só é precisa ao abrir "Adicionar"). */
  library: Promise<ExerciseListItem[]>;
  canEdit: boolean;
}) {
  const [local, setLocal] = useState(items);
  const [prev, setPrev] = useState(items);
  if (items !== prev) {
    setPrev(items);
    setLocal(items);
  }

  const [addingTo, setAddingTo] = useState<SessionBlock | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = local.find((i) => i.id === editingId) ?? null;

  async function persistOrder(next: SessionItemView[], moved?: SessionItemView) {
    setLocal(next);
    const result = await runAction(() =>
      reorderItems({
        session_id: sessionId,
        item_ids: next.map((i) => i.id),
        moved: moved ? { id: moved.id, block: moved.block } : undefined,
      }),
    );
    if (!result.ok) {
      toast.error(result.error);
      setLocal(items);
    }
  }

  function move(id: string, dir: -1 | 1) {
    const next = moveItem(local, id, dir);
    if (!next) return;
    const before = local.find((i) => i.id === id);
    const after = next.find((i) => i.id === id);
    void persistOrder(next, before && after && before.block !== after.block ? after : undefined);
  }

  async function save(item: SessionItemView, patch: ItemPatch) {
    const blockChanged = patch.block !== item.block;
    const base = blockChanged ? setItemBlock(local, item.id, patch.block) : local;
    const next = base.map((i) =>
      i.id === item.id ? { ...i, duration_min: patch.duration_min, notes: patch.notes } : i,
    );
    setLocal(next);
    setEditingId(null);
    const result = await runAction(() =>
      updateSessionItem(item.id, {
        duration_min: patch.duration_min,
        notes: patch.notes ?? "",
        block: patch.block,
      }),
    );
    if (!result.ok) {
      toast.error(result.error);
      setLocal(items);
      return;
    }
    if (blockChanged) {
      // A posição dentro da parte nova também conta: grava a ordem completa.
      await persistOrder(next);
    }
  }

  async function remove(item: SessionItemView) {
    setEditingId(null);
    setLocal((cur) => cur.filter((i) => i.id !== item.id));
    const result = await runAction(() => removeSessionItem(item.id));
    if (!result.ok) {
      toast.error(result.error);
      setLocal(items);
      return;
    }
    toast.success("Tirado do treino");
  }

  const material = mergeMaterial(local.map((i) => i.exercise?.equipment));
  const total = local.reduce((sum, i) => sum + i.duration_min, 0);
  const note = targetNote(total, targetMin);
  const blocks = groupByBlock(local);
  const numberOf = new Map(blocks.flatMap((b) => b.items).map((i, n) => [i.id, n + 1]));

  return (
    <>
      <section className="mb-8" aria-labelledby="plan-title">
        <div className="mb-2 flex items-center justify-between gap-3">
          <SectionTitle>
            <span id="plan-title">Plano</span>
          </SectionTitle>
          {canEdit && local.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="-mt-2"
              onClick={() => setAddingTo("fundamental")}
            >
              <Plus />
              Exercício
            </Button>
          )}
        </div>

        {local.length === 0 ? (
          <EmptyState
            message="Ainda sem exercícios. Junta-os da biblioteca e arruma-os por partes: inicial, fundamental e final."
            action={
              canEdit && (
                <Button onClick={() => setAddingTo("inicial")}>
                  <Plus />
                  Adicionar exercício
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="border-border bg-card mb-4 rounded-lg border px-4 py-3">
              <TimeBar items={local} targetMin={targetMin} />
              {note && (
                <p
                  className={cn(
                    "mt-1.5 text-[13px]",
                    total > (targetMin ?? Infinity)
                      ? "text-warning font-medium"
                      : "text-muted-foreground",
                  )}
                >
                  {note}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-5">
              {blocks.map(({ block, items: blockItems, minutes }) => {
                if (blockItems.length === 0 && !canEdit) return null;
                return (
                  <section key={block} aria-label={BLOCK_LABEL[block]}>
                    <h3 className="mb-1.5 flex items-baseline justify-between px-1">
                      <span className="text-[15px] font-semibold">{BLOCK_LABEL[block]}</span>
                      <span className="text-muted-foreground text-[13px] tabular-nums">
                        {minutes > 0 ? `${minutes} min` : ""}
                      </span>
                    </h3>
                    {blockItems.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => setAddingTo(block)}
                        className="border-border text-muted-foreground active:bg-muted focus-visible:ring-ring flex min-h-12 w-full items-center gap-2 rounded-lg border border-dashed px-4 text-[15px] outline-none focus-visible:ring-2"
                      >
                        <Plus className="size-4" aria-hidden />
                        Juntar à {BLOCK_LABEL[block].toLowerCase()}
                      </button>
                    ) : (
                      <ol className="divide-border border-border bg-card divide-y overflow-hidden rounded-lg border">
                        {blockItems.map((item) => {
                          return (
                            <PlanRow
                              key={item.id}
                              item={item}
                              number={numberOf.get(item.id) ?? 0}
                              sessionId={sessionId}
                              canEdit={canEdit}
                              onOpen={() => setEditingId(item.id)}
                            />
                          );
                        })}
                      </ol>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </section>

      {material.length > 0 && (
        <section className="mb-8">
          <SectionTitle>Material</SectionTitle>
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

      {canEdit && (
        <>
          <AddItemSheet
            open={addingTo !== null}
            onOpenChange={(open) => !open && setAddingTo(null)}
            sessionId={sessionId}
            library={library}
            initialBlock={addingTo ?? "fundamental"}
          />
          <ItemSheet
            item={editing}
            sessionId={sessionId}
            canMoveUp={!!editing && moveItem(local, editing.id, -1) !== null}
            canMoveDown={!!editing && moveItem(local, editing.id, 1) !== null}
            onClose={() => setEditingId(null)}
            onSave={save}
            onMove={move}
            onRemove={remove}
          />
        </>
      )}
    </>
  );
}

function PlanRow({
  item,
  number,
  sessionId,
  canEdit,
  onOpen,
}: {
  item: SessionItemView;
  number: number;
  sessionId: string;
  canEdit: boolean;
  onOpen: () => void;
}) {
  const ex = item.exercise;
  const title = ex?.name ?? item.custom_title ?? "Item";
  const meta = ex
    ? [
        formationLabel(ex.diagram),
        ex.tags
          .slice(0, 2)
          .map((t) => TAG_LABEL[t])
          .join(", "),
        ex.is_archived ? "Arquivado" : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "Item livre";

  const body = (
    <>
      <span className="text-muted-foreground w-5 shrink-0 text-center text-[13px] font-semibold tabular-nums">
        {number}
      </span>
      <ExerciseThumb diagram={ex?.diagram ?? null} size="md" />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-base leading-[21px] font-medium">{title}</span>
        <span className="text-muted-foreground mt-0.5 block truncate text-[13px] leading-[18px]">
          {meta}
        </span>
        {item.notes && (
          <span className="text-foreground/80 mt-1 line-clamp-2 text-[13px] leading-[18px]">
            {item.notes}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-1">
        <span className="text-[17px] font-semibold tabular-nums">{item.duration_min}′</span>
        <ChevronRight aria-hidden className="text-muted-foreground size-4" />
      </span>
    </>
  );

  const rowClass =
    "active:bg-muted focus-visible:bg-muted flex min-h-[84px] w-full items-center gap-3 px-3 py-2.5 text-left outline-none";

  return (
    <li>
      {canEdit ? (
        <button
          type="button"
          onClick={onOpen}
          className={rowClass}
          aria-label={`${number}. ${title}, ${item.duration_min} minutos. Editar`}
        >
          {body}
        </button>
      ) : ex ? (
        <Link href={`/exercicios/${ex.id}?treino=${sessionId}`} className={rowClass}>
          {body}
        </Link>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}
