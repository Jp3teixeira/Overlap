"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import type { Diagram } from "../diagram";
import { DiagramEditor } from "./diagram-editor";

/**
 * O editor do campo em ecrã inteiro: o desenho tem o espaço todo e arrastar peças não
 * faz deslizar a página por trás. As mudanças ficam logo no formulário; "Concluído" fecha.
 */
export function DiagramEditorDialog({
  open,
  onOpenChange,
  value,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: Diagram | null;
  onChange: (next: Diagram | null) => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="bg-background fixed inset-0 z-50 flex flex-col outline-none"
        >
          <header className="border-border bg-card flex items-center justify-between gap-3 border-b px-4 pt-[calc(env(safe-area-inset-top)+0.5rem)] pb-2">
            <div className="min-w-0">
              <DialogPrimitive.Title className="text-lg font-semibold">
                Desenhar o campo
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-muted-foreground text-[13px]">
                Escolhe uma peça e toca no campo. Arrasta para mover.
              </DialogPrimitive.Description>
            </div>
            <Button type="button" onClick={() => onOpenChange(false)}>
              Concluído
            </Button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            <div className="mx-auto max-w-[720px]">
              <DiagramEditor
                value={value}
                onChange={(d) => {
                  onChange(d);
                  if (d === null) onOpenChange(false);
                }}
              />
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
