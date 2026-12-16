"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Pencil, Share2 } from "lucide-react";
import { formatAgo, formatDayLong, formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { STATUS_LABEL, type SessionStatus } from "../labels";
import { effectiveStatus } from "../split";
import type { SessionItemView, SessionRow } from "../types";
import { SessionSheet } from "./session-sheet";
import { ShareSheet } from "./share-sheet";

const STATUS_STYLE: Record<SessionStatus, string> = {
  planeado: "border-border bg-card text-foreground",
  realizado: "border-transparent bg-success text-white dark:text-background",
  cancelado: "border-transparent bg-muted text-muted-foreground",
};

/** Cabeçalho do treino: dia, hora, estado, quem mexeu por último, números e objetivo. */
export function SessionHeader({
  session,
  items,
  today,
  canEdit,
}: {
  session: SessionRow;
  items: SessionItemView[];
  today: string;
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [sharing, setSharing] = useState(false);
  const status = effectiveStatus(session, today);
  const facts = [
    {
      label: "Duração",
      value: session.target_duration_min ? `${session.target_duration_min} min` : "",
    },
    { label: "Jogadores", value: session.expected_players ? String(session.expected_players) : "" },
    { label: "Espaço", value: session.space ?? "" },
  ].filter((f) => f.value);

  return (
    <header className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <Link
          href="/treinos"
          className="text-primary hit-44 -ml-1.5 inline-flex h-9 items-center gap-0.5 rounded-md pr-2 text-[15px] font-medium"
        >
          <ChevronLeft className="size-5" strokeWidth={2} />
          Treinos
        </Link>
        <div className="-mr-2 flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => setSharing(true)}>
            <Share2 className="!size-4" />
            Partilhar
          </Button>
          {canEdit && (
            <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="!size-4" />
              Editar
            </Button>
          )}
        </div>
      </div>

      <h1 className="text-[26px] leading-[30px] font-[650] tracking-tight">
        {formatDayLong(session.session_date)}
      </h1>
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[15px]">
        {session.start_time && (
          <span className="text-muted-foreground">{formatTime(session.start_time)}</span>
        )}
        <span
          className={cn(
            "rounded-full border px-2.5 py-0.5 text-[13px] font-medium",
            STATUS_STYLE[status],
          )}
        >
          {STATUS_LABEL[status]}
        </span>
      </p>
      <p className="text-muted-foreground mt-1.5 text-[13px]" suppressHydrationWarning>
        {session.updated_by_name
          ? `Mexido por ${session.updated_by_name}, ${formatAgo(session.updated_at)}`
          : `Atualizado ${formatAgo(session.updated_at)}`}
      </p>

      {facts.length > 0 && (
        <dl className="bg-border border-border mt-4 grid auto-cols-fr grid-flow-col gap-px overflow-hidden rounded-lg border">
          {facts.map((f) => (
            <div key={f.label} className="bg-card px-3 py-2.5">
              <dt className="text-muted-foreground text-[13px]">{f.label}</dt>
              <dd className="text-[17px] leading-6 font-semibold break-words">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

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

      <ShareSheet
        open={sharing}
        onOpenChange={setSharing}
        session={session}
        items={items}
        canEdit={canEdit}
      />
      {canEdit && (
        <SessionSheet open={editing} onOpenChange={setEditing} today={today} session={session} />
      )}
    </header>
  );
}
