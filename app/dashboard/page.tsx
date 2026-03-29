"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScoreDimensionLabel } from "@/components/score-dimension-label";
import { SCORE_LABELS } from "@/lib/constants";
import { daysUntil, exitProgressPercent, formatFullDate } from "@/lib/date";
import { usePivot } from "@/lib/pivot-context";
import type { ScoreDimension } from "@/lib/types";

function CircularReadiness({ value }: { value: number }) {
  const normalized = Math.max(0, Math.min(100, value));

  return (
    <div className="relative mx-auto flex h-40 w-40 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(rgb(var(--accent)) ${normalized}%, rgb(39 39 42) ${normalized}% 100%)`,
        }}
      />
      <div className="absolute inset-2 rounded-full bg-zinc-950" />
      <div className="relative text-center">
        <p className="text-4xl font-black text-accent">{normalized}%</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, readiness, completeMission } = usePivot();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const countdownDays = useMemo(
    () => Math.max(0, daysUntil(data?.onboarding.quitDate, now)),
    [data?.onboarding.quitDate, now],
  );

  const exitProgress = useMemo(
    () => exitProgressPercent(data?.onboarding.quitDate, data?.createdAt, now),
    [data?.createdAt, data?.onboarding.quitDate, now],
  );

  if (!data) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 md:px-8 md:py-10">
      <Card className="border-zinc-800 bg-zinc-950/60">
        <CardHeader>
          <CardDescription className="uppercase tracking-[0.16em] text-muted-foreground">
            The Countdown
          </CardDescription>
          <CardTitle className="text-4xl font-black leading-none md:text-6xl">
            {countdownDays} days until freedom
          </CardTitle>
          <p className="text-sm text-muted-foreground md:text-base">
            Quit date: <span className="text-fg">{formatFullDate(data.onboarding.quitDate)}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            You are <span className="font-semibold text-accent">{exitProgress}%</span> of the way to
            your exit.
          </p>
        </CardHeader>
      </Card>

      <Card className="border-zinc-800 bg-zinc-950/60">
        <CardHeader>
          <CardDescription className="uppercase tracking-[0.16em] text-muted-foreground">
            The Pivot Score
          </CardDescription>
          <CardTitle className="text-2xl font-extrabold md:text-3xl">
            Pivot Readiness: <span className="text-accent">{readiness}%</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-[220px_1fr] md:items-center">
          <CircularReadiness value={readiness} />

          <div className="space-y-4">
            {(Object.keys(SCORE_LABELS) as ScoreDimension[]).map((dimension) => (
              <div key={dimension} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <p className="font-medium text-fg">
                    <ScoreDimensionLabel dimension={dimension} />
                  </p>
                  <p className="text-muted-foreground">{data.scores[dimension]}%</p>
                </div>
                <Progress value={data.scores[dimension]} className="h-2.5 bg-zinc-800" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-950/60">
        <CardHeader>
          <CardDescription className="uppercase tracking-[0.16em] text-muted-foreground">
            This Week&apos;s Missions
          </CardDescription>
          <CardTitle className="text-2xl font-extrabold md:text-3xl">
            Exploit the role you have before it&apos;s gone.
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.weeklyMissions.missions.map((mission) => (
            <article
              key={mission.id}
              className={[
                "rounded-xl border p-4 transition-colors",
                mission.completed
                  ? "border-green-700 bg-green-950/35"
                  : "border-zinc-800 bg-zinc-900/70",
              ].join(" ")}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold leading-snug md:text-lg">{mission.title}</h3>
                  <p className="text-sm text-muted-foreground">{mission.description}</p>
                  <p className="text-xs uppercase tracking-[0.14em] text-accent/90">
                    <ScoreDimensionLabel dimension={mission.affects} /> (+{mission.impact})
                  </p>
                </div>
                <Button
                  onClick={() => completeMission(mission.id)}
                  disabled={mission.completed}
                  variant={mission.completed ? "secondary" : "default"}
                  className={mission.completed ? "bg-green-800/40 text-green-100 hover:bg-green-800/40" : ""}
                >
                  {mission.completed ? "Done ✓" : "Complete"}
                </Button>
              </div>
            </article>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
