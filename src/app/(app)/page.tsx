import Link from "next/link";
import { Suspense } from "react";
import { ClipboardList, TrafficCone } from "lucide-react";
import { OverlapMark } from "@/components/overlap-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { TimeBar } from "@/components/time-bar";
import { EmptyState } from "@/components/empty-state";
import { SectionTitle } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { getHomeSession } from "@/features/training/queries";
import { formatCountdown, formatDayLong, formatTime, todayISO } from "@/lib/dates";
import { getCurrentTeam } from "@/lib/team";

const tile = "h-auto flex-col gap-1 py-3 text-sm";
const card =
  "border-border bg-card active:bg-muted relative block overflow-hidden rounded-lg border p-4 outline-none focus-visible:bg-muted";
const marker = <span aria-hidden className="bg-marker absolute inset-y-0 left-0 w-[3px]" />;

// Início: próximo treino e 2 atalhos. Nada mais.
export default function HomePage() {
  return (
    <>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="flex items-center gap-2.5 text-[26px] leading-[30px] font-[650] tracking-tight lg:hidden">
          <OverlapMark className="text-primary h-5 w-8" />
          Overlap
        </h1>
        <div className="-mr-2 flex items-center lg:hidden">
          <ThemeToggle variant="icon" />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground">
              Sair
            </Button>
          </form>
        </div>
        <h1 className="hidden text-[26px] leading-[30px] font-[650] tracking-tight lg:block">
          Início
        </h1>
      </header>

      <div className="flex flex-col gap-6">
        <Suspense fallback={<HomeSessionSkeleton />}>
          <HomeSession />
        </Suspense>

        <nav aria-label="Atalhos" className="grid grid-cols-2 gap-2">
          <Button asChild variant="outline" className={tile}>
            <Link href="/treinos">
              <ClipboardList />
              Treino
            </Link>
          </Button>
          <Button asChild variant="outline" className={tile}>
            <Link href="/exercicios">
              <TrafficCone />
              Exercícios
            </Link>
          </Button>
        </nav>
      </div>
    </>
  );
}

/** Próximo treino: dia, hora, nº de exercícios e minutos planeados. Lê a sessão, por isso vive no <Suspense>. */
async function HomeSession() {
  await getCurrentTeam();
  const today = todayISO();
  const next = await getHomeSession(today);

  return (
    <section>
      <SectionTitle>Próximo treino</SectionTitle>
      {next ? (
        <Link href={`/treinos/${next.id}`} className={card}>
          {marker}
          <p className="text-base leading-[22px] font-medium">{formatDayLong(next.session_date)}</p>
          <p className="text-muted-foreground mt-0.5 text-[13px] leading-[18px]">
            {[
              formatCountdown(today, next.session_date),
              formatTime(next.start_time),
              next.item_count > 0
                ? `${next.item_count} ${next.item_count === 1 ? "exercício" : "exercícios"}`
                : "Sem exercícios",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {next.item_count > 0 && (
            <TimeBar items={next.items} targetMin={next.target_duration_min} className="mt-3" />
          )}
        </Link>
      ) : (
        <EmptyState message="Ainda não há treinos planeados. Planeia o próximo em Treinos." />
      )}
    </section>
  );
}

function HomeSessionSkeleton() {
  return (
    <section aria-busy aria-label="A carregar o próximo treino">
      <SectionTitle>Próximo treino</SectionTitle>
      <Skeleton className="h-14 w-full" />
    </section>
  );
}
