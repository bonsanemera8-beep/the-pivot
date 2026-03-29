"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ScoreDimensionLabel } from "@/components/score-dimension-label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { averageReadiness } from "@/lib/pivot-engine";
import { formatFullDate } from "@/lib/date";
import { usePivot } from "@/lib/pivot-context";

export default function ProgressPage() {
  const { data } = usePivot();
  if (!data) {
    return null;
  }

  const chartData = [...data.logs]
    .slice()
    .reverse()
    .map((entry) => ({
      date: new Date(entry.completedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      score: entry.totalAfter,
    }));
  const baseline = averageReadiness(data.scores);
  const displayChartData =
    chartData.length > 0
      ? chartData
      : [
          {
            date: "Today",
            score: baseline,
          },
        ];

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 md:px-8 md:py-10">
      <Card className="border-zinc-800 bg-zinc-950/60">
        <CardHeader>
          <CardDescription className="uppercase tracking-[0.16em] text-muted-foreground">
            Progress Log
          </CardDescription>
          <CardTitle className="text-2xl font-extrabold md:text-3xl">
            Receipts over intentions.
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={displayChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(63 63 70)" />
                <XAxis dataKey="date" stroke="rgb(161 161 170)" />
                <YAxis stroke="rgb(161 161 170)" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgb(24 24 27)",
                    border: "1px solid rgb(63 63 70)",
                    color: "rgb(250 250 250)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="rgb(245 158 11)"
                  strokeWidth={3}
                  dot={{ fill: "rgb(245 158 11)", r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {data.logs.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-zinc-700 bg-zinc-900/50 p-4 text-sm text-muted-foreground">
              No completed missions yet. Head to your dashboard to start.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-950/60">
        <CardHeader>
          <CardDescription className="uppercase tracking-[0.16em] text-muted-foreground">
            Completed Missions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.logs.length === 0 ? null : (
            <>
              {data.logs.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 text-sm"
                >
                  <p className="font-medium text-fg">{entry.missionTitle}</p>
                  <p className="mt-1 text-muted-foreground">
                    {formatFullDate(entry.completedAt)} · <ScoreDimensionLabel dimension={entry.affects} /> · +
                    {entry.impact}
                  </p>
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
