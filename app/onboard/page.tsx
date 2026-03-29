"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { EMPTY_ONBOARDING, ONBOARDING_STEPS } from "@/lib/constants";
import { usePivot } from "@/lib/pivot-context";

export default function OnboardPage() {
  const { data, saveOnboarding } = usePivot();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(data?.onboarding ?? EMPTY_ONBOARDING);

  const activeStep = ONBOARDING_STEPS[step];
  const value = answers[activeStep.key];
  const progressValue = ((step + 1) / ONBOARDING_STEPS.length) * 100;
  const canContinue = typeof value === "string" && value.trim().length > 0;

  const stepCopy = useMemo(() => {
    if (step === 0) {
      return "Let's be honest about where you are.";
    }
    if (step === ONBOARDING_STEPS.length - 1) {
      return "Last one. No vague answers.";
    }
    return "No fluff. Just the facts.";
  }, [step]);

  const onNext = () => {
    if (!canContinue) {
      return;
    }
    if (step === ONBOARDING_STEPS.length - 1) {
      saveOnboarding(answers);
      return;
    }
    setStep((prev) => Math.min(prev + 1, ONBOARDING_STEPS.length - 1));
  };

  const onBack = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  return (
    <section className="mx-auto flex min-h-screen w-full max-w-2xl items-center px-4 py-8 md:px-8">
      <Card className="w-full border-zinc-800 bg-zinc-950/70">
        <CardHeader className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted-foreground">
              <span>Step {step + 1} of 6</span>
              <span>{Math.round(progressValue)}%</span>
            </div>
            <Progress value={progressValue} className="h-1.5 bg-zinc-800" />
          </div>
          <CardDescription className="text-sm text-accent">{stepCopy}</CardDescription>
          <CardTitle className="text-2xl leading-tight md:text-3xl">{activeStep.question}</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="min-h-[220px] animate-in fade-in-0 duration-300">
            {activeStep.type === "textarea" ? (
              <Textarea
                value={value}
                onChange={(event) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [activeStep.key]: event.target.value,
                  }))
                }
                placeholder={activeStep.placeholder}
                className="min-h-[220px] text-base"
              />
            ) : (
              <Input
                type={activeStep.type}
                value={value}
                onChange={(event) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [activeStep.key]: event.target.value,
                  }))
                }
                placeholder={activeStep.placeholder}
                className="h-12 text-base"
              />
            )}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="secondary" onClick={onBack} disabled={step === 0}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button onClick={onNext} disabled={!canContinue}>
              {step === ONBOARDING_STEPS.length - 1 ? "Build My Exit Plan" : "Next"}
              {step !== ONBOARDING_STEPS.length - 1 && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
