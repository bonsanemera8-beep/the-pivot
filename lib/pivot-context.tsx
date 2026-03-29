"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { EMPTY_ONBOARDING, SCORE_LABELS } from "@/lib/constants";
import {
  averageReadiness,
  clearPivotData,
  createInitialPivotData,
  generateWeeklyMissions,
  getWeekKey,
  loadPivotData,
  persistPivotData,
} from "@/lib/pivot-engine";
import type { MissionLogEntry, OnboardingAnswers, PivotData } from "@/lib/types";

type PivotContextValue = {
  data: PivotData | null;
  isLoaded: boolean;
  readiness: number;
  saveOnboarding: (answers: OnboardingAnswers) => void;
  updateOnboardingField: <K extends keyof OnboardingAnswers>(
    key: K,
    value: OnboardingAnswers[K],
  ) => void;
  completeMission: (missionId: string) => void;
  resetAll: () => void;
  updateQuitDate: (quitDate: string) => void;
};

const PivotContext = createContext<PivotContextValue | undefined>(undefined);

function sortLogs(a: MissionLogEntry, b: MissionLogEntry) {
  return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
}

export function PivotProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PivotData | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loaded = loadPivotData();
    setData(loaded);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!data) {
      return;
    }
    persistPivotData(data);
  }, [data]);

  useEffect(() => {
    if (!data || !isLoaded) {
      return;
    }
    const currentWeek = getWeekKey();
    if (data.weeklyMissions.weekKey === currentWeek) {
      return;
    }
    setData((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        weeklyMissions: generateWeeklyMissions(currentWeek, prev.onboarding),
        updatedAt: new Date().toISOString(),
      };
    });
  }, [data, isLoaded]);

  const saveOnboarding = (answers: OnboardingAnswers) => {
    setData((prev) => {
      const base = prev ?? createInitialPivotData();
      const now = new Date().toISOString();
      return {
        ...base,
        onboarding: answers,
        onboardingComplete: true,
        scores: prev?.onboardingComplete ? base.scores : createInitialPivotData().scores,
        weeklyMissions: generateWeeklyMissions(getWeekKey(), answers),
        updatedAt: now,
        createdAt: base.createdAt || now,
      };
    });
  };

  const updateOnboardingField = <K extends keyof OnboardingAnswers>(
    key: K,
    value: OnboardingAnswers[K],
  ) => {
    setData((prev) => {
      const base = prev ?? createInitialPivotData();
      return {
        ...base,
        onboarding: {
          ...base.onboarding,
          [key]: value,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const completeMission = (missionId: string) => {
    setData((prev) => {
      if (!prev) {
        return prev;
      }
      const mission = prev.weeklyMissions.missions.find((item) => item.id === missionId);
      if (!mission || mission.completed) {
        return prev;
      }

      const completedAt = new Date().toISOString();
      const dimension = mission.affects;
      const updatedScore = Math.min(100, prev.scores[dimension] + mission.impact);

      const nextMissions = prev.weeklyMissions.missions.map((item) =>
        item.id === missionId ? { ...item, completed: true, completedAt } : item,
      );

      const nextLog: MissionLogEntry = {
        id: `${mission.id}-${completedAt}`,
        missionId: mission.id,
        missionTitle: mission.title,
        affects: mission.affects,
        impact: mission.impact,
        completedAt,
        totalAfter: Math.round(
          (Object.values({
            ...prev.scores,
            [dimension]: updatedScore,
          }).reduce((sum, value) => sum + value, 0) / Object.keys(SCORE_LABELS).length) * 10,
        ) / 10,
      };

      return {
        ...prev,
        scores: {
          ...prev.scores,
          [dimension]: updatedScore,
        },
        weeklyMissions: {
          ...prev.weeklyMissions,
          missions: nextMissions,
        },
        logs: [nextLog, ...prev.logs].sort(sortLogs),
        updatedAt: completedAt,
      };
    });
  };

  const resetAll = () => {
    clearPivotData();
    setData(createInitialPivotData());
  };

  const updateQuitDate = (quitDate: string) => {
    setData((prev) => {
      const base = prev ?? createInitialPivotData();
      return {
        ...base,
        onboarding: {
          ...(base.onboarding || EMPTY_ONBOARDING),
          quitDate,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const readiness = useMemo(
    () => (data ? averageReadiness(data.scores) : 0),
    [data],
  );

  const value: PivotContextValue = {
    data,
    isLoaded,
    readiness,
    saveOnboarding,
    updateOnboardingField,
    completeMission,
    resetAll,
    updateQuitDate,
  };

  return <PivotContext.Provider value={value}>{children}</PivotContext.Provider>;
}

export function usePivot() {
  const context = useContext(PivotContext);
  if (!context) {
    throw new Error("usePivot must be used within PivotProvider");
  }
  return context;
}
