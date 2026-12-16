"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Field } from "@/components/field";
import { SectionTitle } from "@/components/page-header";
import { ResponsiveSheet } from "@/components/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { runAction } from "@/lib/run-action";
import { closeSession, setSessionStatus } from "../actions";
import type { SessionRow } from "../types";

/** Fecho do treino: marcar como realizado e registar o que aconteceu. */
export function SessionClose({
  session,
  today,
  canEdit,
}: {
  session: SessionRow;
  today: string;
  canEdit: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(session.post_notes ?? "");
  const [pending, startTransition] = useTransition();
  // Fecho automático: depois do dia, o treino conta como feito. A nota é opcional.
  const started = session.session_date <= today;
  const hasNote = Boolean(session.post_notes);

  if (session.status === "cancelado" || !started) return null;
  if (!canEdit && !hasNote) return null;

  function openSheet() {
    setText(session.post_notes ?? "");
    setOpen(true);
  }

  function save() {
    startTransition(async () => {
      const result = await runAction(() => closeSession(session.id, { post_notes: text }));
      if (!result.ok) return void toast.error(result.error);
      toast.success("Nota guardada");
      setOpen(false);
    });
  }

  function reopen() {
    startTransition(async () => {
      const result = await runAction(() => setSessionStatus(session.id, "planeado"));
      if (!result.ok) return void toast.error(result.error);
      toast.success("Treino reaberto");
    });
  }

  return (
    <section className="mb-8">
      <SectionTitle>Depois do treino</SectionTitle>

      {hasNote ? (
        <p className="text-[17px] leading-[25px] whitespace-pre-wrap">{session.post_notes}</p>
      ) : (
        <p className="text-muted-foreground text-[15px] leading-[22px]">
          O que correu bem, o que mudaste, o que repetir. Fica no histórico para da próxima vez.
        </p>
      )}
      {canEdit && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={openSheet}>
            {hasNote ? "Editar nota" : "Escrever nota"}
          </Button>
          {session.status === "realizado" && session.session_date >= today && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={reopen}
              disabled={pending}
            >
              Reabrir treino
            </Button>
          )}
        </div>
      )}

      <ResponsiveSheet
        open={open}
        onOpenChange={setOpen}
        title="Nota do treino"
        footer={
          <Button onClick={save} disabled={pending}>
            {pending ? "A guardar…" : "Guardar nota"}
          </Button>
        }
      >
        <Field
          label="O que aconteceu?"
          htmlFor="close-notes"
          hint="Opcional. O que correu bem, o que mudaste, o que repetir."
        >
          <Textarea
            id="close-notes"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            className="min-h-32"
          />
        </Field>
      </ResponsiveSheet>
    </section>
  );
}
