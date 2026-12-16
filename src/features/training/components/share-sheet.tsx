"use client";

import { useState, useTransition } from "react";
import { Check, Copy, Link2, Link2Off, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/responsive-sheet";
import { Button } from "@/components/ui/button";
import { runAction } from "@/lib/run-action";
import { setSessionShare } from "../actions";
import { sessionShareText } from "../share-text";
import type { SessionItemView, SessionRow } from "../types";

/**
 * Partilhar o treino com outro treinador: o plano em texto (para o WhatsApp) e,
 * se quiseres, um link só de leitura que abre sem conta, com os desenhos.
 */
export function ShareSheet({
  open,
  onOpenChange,
  session,
  items,
  canEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: SessionRow;
  items: SessionItemView[];
  canEdit: boolean;
}) {
  const [token, setToken] = useState(session.share_token);
  const [copied, setCopied] = useState<"text" | "link" | null>(null);
  const [pending, startTransition] = useTransition();

  const [prevToken, setPrevToken] = useState(session.share_token);
  if (session.share_token !== prevToken) {
    setPrevToken(session.share_token);
    setToken(session.share_token);
  }

  const link =
    token && typeof window !== "undefined" ? `${window.location.origin}/p/${token}` : undefined;
  const text = sessionShareText(session, items, link);

  async function copy(value: string, what: "text" | "link") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Não deu para copiar. Seleciona o texto e copia à mão.");
    }
  }

  async function shareNative() {
    try {
      await navigator.share({ text });
    } catch {
      // Cancelado pelo utilizador: não é erro.
    }
  }

  function toggleLink(enabled: boolean) {
    startTransition(async () => {
      const result = await runAction<{ token: string | null }>(() =>
        setSessionShare(session.id, enabled),
      );
      if (!result.ok) return void toast.error(result.error);
      setToken(result.data.token);
      toast.success(enabled ? "Link criado" : "Link desligado: quem o tinha já não abre");
    });
  }

  const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Partilhar treino"
      description="Para o outro treinador saber o plano antes de chegar ao campo."
      footer={
        <div className="grid gap-2 sm:grid-cols-2">
          <Button onClick={() => copy(text, "text")}>
            {copied === "text" ? <Check /> : <Copy />}
            {copied === "text" ? "Copiado" : "Copiar texto"}
          </Button>
          {canNativeShare && (
            <Button variant="outline" onClick={shareNative}>
              <Share2 />
              Enviar…
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <pre className="border-border bg-muted max-h-64 overflow-y-auto rounded-lg border p-3 font-sans text-[14px] leading-[20px] whitespace-pre-wrap">
          {text}
        </pre>

        <section className="border-border flex flex-col gap-3 rounded-lg border p-4">
          <div>
            <h3 className="text-[15px] font-semibold">Link só de leitura</h3>
            <p className="text-muted-foreground mt-0.5 text-[13px] leading-[18px]">
              Abre sem conta e mostra o plano com os desenhos dos exercícios. Quem tiver o link não
              pode mudar nada.
            </p>
          </div>
          {token ? (
            <>
              <p className="bg-muted truncate rounded-md px-3 py-2 font-mono text-[13px]">{link}</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => link && copy(link, "link")}>
                  {copied === "link" ? <Check /> : <Link2 />}
                  {copied === "link" ? "Copiado" : "Copiar link"}
                </Button>
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    disabled={pending}
                    onClick={() => toggleLink(false)}
                  >
                    <Link2Off />
                    Desligar link
                  </Button>
                )}
              </div>
            </>
          ) : canEdit ? (
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              disabled={pending}
              onClick={() => toggleLink(true)}
            >
              <Link2 />
              {pending ? "A criar…" : "Criar link"}
            </Button>
          ) : (
            <p className="text-muted-foreground text-[13px]">Ainda não há link.</p>
          )}
        </section>
      </div>
    </ResponsiveSheet>
  );
}
