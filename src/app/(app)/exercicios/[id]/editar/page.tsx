import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { ExerciseForm } from "@/features/exercises/components/exercise-form";
import { getExercise } from "@/features/exercises/queries";
import { getCurrentTeam } from "@/lib/team";

export default function EditExercisePage({ params }: PageProps<"/exercicios/[id]/editar">) {
  return (
    <Suspense
      fallback={
        <div aria-busy aria-label="A carregar">
          <Skeleton className="mb-4 h-9 w-28" />
          <Skeleton className="mb-6 h-8 w-2/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <EditExercise params={params} />
    </Suspense>
  );
}

async function EditExercise({ params }: Pick<PageProps<"/exercicios/[id]/editar">, "params">) {
  const { id } = await params;
  const [exercise, team] = await Promise.all([getExercise(id), getCurrentTeam()]);
  if (!team.canEdit) redirect(`/exercicios/${id}`);
  return (
    <>
      <title>{`Editar ${exercise.name} · Overlap`}</title>
      <ExerciseForm key={exercise.id} exercise={exercise} />
    </>
  );
}
