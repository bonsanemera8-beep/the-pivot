"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ONBOARDING_STEPS } from "@/lib/constants";
import { formatFullDate } from "@/lib/date";
import { usePivot } from "@/lib/pivot-context";
import type { OnboardingAnswers } from "@/lib/types";

const fieldLabels: Record<keyof OnboardingAnswers, string> = {
  jobTitleIndustry: "Current job title and industry",
  dayToDay: "Day-to-day reality",
  pivotTarget: "Pivot target",
  quitDate: "Target quit date",
  biggestFear: "Biggest fear about leaving",
  skillsUsed: "Current skills in play",
};

export default function SettingsPage() {
  const router = useRouter();
  const { data, updateOnboardingField, updateQuitDate, resetAll } = usePivot();
  const [resetPending, setResetPending] = useState(false);

  const onboardingFields = useMemo(
    () => ONBOARDING_STEPS.map((step) => step.key),
    [],
  );

  if (!data) {
    return null;
  }

  const onFieldChange = (key: keyof OnboardingAnswers, value: string) => {
    if (key === "quitDate") {
      updateQuitDate(value);
      return;
    }
    updateOnboardingField(key, value);
  };

  const onReset = () => {
    if (!resetPending) {
      setResetPending(true);
      return;
    }
    resetAll();
    router.replace("/onboard");
  };

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 md:px-8 md:py-10">
      <Card className="border-zinc-800 bg-zinc-950/60">
        <CardHeader>
          <CardDescription className="uppercase tracking-[0.16em] text-muted-foreground">
            Settings
          </CardDescription>
          <CardTitle className="text-2xl font-extrabold md:text-3xl">
            Keep your plan honest and current.
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Quit date currently set to{" "}
            <span className="font-medium text-accent">{formatFullDate(data.onboarding.quitDate)}</span>
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {onboardingFields.map((fieldKey) => {
            const step = ONBOARDING_STEPS.find((item) => item.key === fieldKey);
            if (!step) {
              return null;
            }
            const value = data.onboarding[fieldKey];
            return (
              <div key={fieldKey} className="space-y-2">
                <label className="block text-sm font-medium text-fg">{fieldLabels[fieldKey]}</label>
                {step.type === "textarea" ? (
                  <Textarea
                    value={value}
                    onChange={(event) => onFieldChange(fieldKey, event.target.value)}
                    className="min-h-[120px]"
                  />
                ) : (
                  <Input
                    type={step.type}
                    value={value}
                    onChange={(event) => onFieldChange(fieldKey, event.target.value)}
                  />
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="border-red-900/60 bg-red-950/20">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-red-200">Reset everything</CardTitle>
          <CardDescription className="text-red-200/80">
            This wipes your onboarding answers, missions, scores, and log.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={onReset}>
            {resetPending ? "Confirm reset now" : "Reset everything"}
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
