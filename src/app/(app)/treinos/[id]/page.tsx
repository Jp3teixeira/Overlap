import { Suspense } from "react";
import { ListSkeleton } from "@/components/list-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { listExercises } from "@/features/exercises/queries";
import { SessionActions } from "@/features/training/components/session-actions";
import { SessionClose } from "@/features/training/components/session-close";
import { SessionHeader } from "@/features/training/components/session-header";
import { SessionPlan } from "@/features/training/components/session-plan";
import { getSession } from "@/features/training/queries";
import { formatDayLong, todayISO } from "@/lib/dates";
import { getCurrentTeam } from "@/lib/team";

export default function SessionPage({ params }: PageProps<"/treinos/[id]">) {
  return (
    <Suspense fallback={<SessionSkeleton />}>
      <SessionData params={params} />
    </Suspense>
  );
}

async function SessionData({ params }: Pick<PageProps<"/treinos/[id]">, "params">) {
  const { id } = await params;
  const { session, items } = await getSession(id);
  const [team, library] = await Promise.all([
    getCurrentTeam(),
    listExercises({ q: "", tags: [], archived: false }),
  ]);
  const today = todayISO();

  return (
    <>
      <title>{`Treino ${formatDayLong(session.session_date)} · Overlap`}</title>
      <SessionHeader session={session} today={today} canEdit={team.canEdit} />
      <SessionPlan
        sessionId={session.id}
        items={items}
        targetMin={session.target_duration_min}
        library={library}
        canEdit={team.canEdit}
      />
      <SessionClose session={session} canEdit={team.canEdit} />

      {team.canEdit && <SessionActions session={session} today={today} />}
    </>
  );
}

function SessionSkeleton() {
  return (
    <div aria-busy aria-label="A carregar">
      <Skeleton className="mb-4 h-9 w-24" />
      <Skeleton className="mb-2 h-8 w-2/3" />
      <Skeleton className="mb-6 h-5 w-1/3" />
      <Skeleton className="mb-3 h-16 w-full" />
      <ListSkeleton rows={4} />
    </div>
  );
}
