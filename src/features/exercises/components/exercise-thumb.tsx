import { LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Diagram } from "../diagram";
import { PitchDiagram } from "./pitch-diagram";

const SIZE = { sm: "h-12 w-16", md: "h-16 w-24" } as const;

/** Miniatura do exercício: o campo desenhado, ou um ícone se ainda não tem desenho. */
export function ExerciseThumb({
  diagram,
  size = "sm",
}: {
  diagram: Diagram | null;
  size?: keyof typeof SIZE;
}) {
  return (
    <span
      className={cn(
        "bg-muted grid shrink-0 place-items-center overflow-hidden rounded-md",
        SIZE[size],
      )}
    >
      {diagram ? (
        <PitchDiagram diagram={diagram} className={SIZE[size]} aria-hidden />
      ) : (
        <LayoutGrid aria-hidden className="text-muted-foreground size-5" />
      )}
    </span>
  );
}
