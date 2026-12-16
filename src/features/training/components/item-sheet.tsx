"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Trash2 } from "lucide-react";
import { Field } from "@/components/field";
import { MinutesStepper } from "@/components/minutes-stepper";
import { ResponsiveSheet } from "@/components/responsive-sheet";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { BLOCK_SHORT, SESSION_BLOCKS, type SessionBlock } from "../labels";
import type { SessionItemView } from "../types";

export type ItemPatch = { duration_min: number; notes: string | null; block: SessionBlock };

/**
 * Folha de um item do treino: minutos, parte, nota para este treino e ordem.
 * Minutos, parte e nota gravam em "Guardar"; subir/descer e tirar são imediatos.
 */
export function ItemSheet({
  item,
  sessionId,
  canMoveUp,
  canMoveDown,
  onClose,
  onSave,
  onMove,
  onRemove,
}: {
  item: SessionItemView | null;
  sessionId: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onClose: () => void;
  onSave: (item: SessionItemView, patch: ItemPatch) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onRemove: (item: SessionItemView) => void;
}) {
  const [minutes, setMinutes] = useState(10);
  const [block, setBlock] = useState<SessionBlock>("fundamental");
  const [notes, setNotes] = useState("");
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [seenBlock, setSeenBlock] = useState<SessionBlock | null>(null);

  // Repõe o formulário quando abre para outro item.
  if (item && item.id !== openFor) {
    setOpenFor(item.id);
    setMinutes(item.duration_min);
    setBlock(item.block);
    setSeenBlock(item.block);
    setNotes(item.notes ?? "");
  } else if (item && item.block !== seenBlock) {
    // Subir/descer pode mudá-lo de parte: acompanha.
    setSeenBlock(item.block);
    setBlock(item.block);
  }
  if (!item && openFor !== null) setOpenFor(null);

  const title = item?.exercise?.name ?? item?.custom_title ?? "Item";

  return (
    <ResponsiveSheet
      open={item !== null}
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={item?.exercise ? undefined : "Item livre"}
      footer={
        item && (
          <Button
            onClick={() =>
              onSave(item, { duration_min: minutes, block, notes: notes.trim() || null })
            }
          >
            Guardar
          </Button>
        )
      }
    >
      {item && (
        <div className="flex flex-col gap-5">
          {item.exercise && (
            <Link
              href={`/exercicios/${item.exercise.id}?treino=${sessionId}`}
              className="text-primary hit-44 inline-flex items-center gap-1.5 self-start text-[15px] font-medium"
            >
              <ExternalLink className="size-4" aria-hidden />
              Ver o exercício completo
            </Link>
          )}

          <Field label="Minutos neste treino">
            <MinutesStepper label={`Minutos de ${title}`} value={minutes} onChange={setMinutes} />
          </Field>

          <Field label="Parte do treino">
            <Segmented
              aria-label="Parte do treino"
              options={SESSION_BLOCKS.map((b) => ({ value: b, label: BLOCK_SHORT[b] }))}
              value={block}
              onChange={setBlock}
            />
          </Field>

          <Field
            label="Nota para este treino"
            htmlFor="item-notes"
            hint="Adaptações, o que pedir, quem faz o quê. Não muda o exercício na biblioteca."
          >
            <Textarea
              id="item-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: só 2 toques; trocar equipas a meio"
              maxLength={500}
              className="min-h-24"
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Ordem</span>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" disabled={!canMoveUp} onClick={() => onMove(item.id, -1)}>
                <ArrowUp />
                Subir
              </Button>
              <Button variant="outline" disabled={!canMoveDown} onClick={() => onMove(item.id, 1)}>
                <ArrowDown />
                Descer
              </Button>
            </div>
          </div>

          <Button
            variant="ghost"
            className="text-destructive self-start"
            onClick={() => onRemove(item)}
          >
            <Trash2 />
            Tirar do treino
          </Button>
        </div>
      )}
    </ResponsiveSheet>
  );
}
