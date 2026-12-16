import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { ExerciseForm } from "@/features/exercises/components/exercise-form";
import { getCurrentTeam } from "@/lib/team";

export const metadata: Metadata = { title: "Novo exercício" };

export default function NewExercisePage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewExercise />
    </Suspense>
  );
}

async function NewExercise() {
  const team = await getCurrentTeam();
  if (!team.canEdit) redirect("/exercicios");
  return <ExerciseForm />;
}

function FormSkeleton() {
  return (
    <div aria-busy aria-label="A carregar">
      <Skeleton className="mb-4 h-9 w-28" />
      <Skeleton className="mb-6 h-8 w-2/3" />
      <Skeleton className="mb-4 h-20 w-full" />
      <Skeleton className="mb-4 h-11 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
