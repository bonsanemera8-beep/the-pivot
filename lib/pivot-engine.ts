import {
  EMPTY_ONBOARDING,
  INITIAL_SCORE_RANGE,
  MISSION_POOL,
  SCORE_LABELS,
  STORAGE_KEY,
} from "@/lib/constants";
import type {
  Mission,
  OnboardingAnswers,
  PivotData,
  ScoreDimension,
  ScoreState,
  WeeklyMissionSet,
} from "@/lib/types";

const scoreDimensions = Object.keys(SCORE_LABELS) as ScoreDimension[];

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function seededInt(random: () => number, min: number, max: number) {
  return Math.floor(random() * (max - min + 1)) + min;
}

function seededRandom(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += h << 13;
    h ^= h >>> 7;
    h += h << 3;
    h ^= h >>> 17;
    h += h << 5;
    const value = (h >>> 0) / 4294967295;
    return value;
  };
}

export function getWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function generateInitialScores() {
  return scoreDimensions.reduce<ScoreState>((acc, key) => {
    acc[key] = randomInt(INITIAL_SCORE_RANGE[0], INITIAL_SCORE_RANGE[1]);
    return acc;
  }, {} as ScoreState);
}

function chooseMissions(weekKey: string, onboarding: OnboardingAnswers) {
  const jobTitle = onboarding.jobTitleIndustry.trim() || "your current role";
  const random = seededRandom(`${weekKey}-${jobTitle}-${onboarding.pivotTarget}`);
  const shuffled = [...MISSION_POOL].sort(() => random() - 0.5);
  const selected = shuffled.slice(0, 3);
  const missions: Mission[] = selected.map((mission, index) => {
    const impact = seededInt(random, mission.impactRange[0], mission.impactRange[1]);
    return {
      id: `${weekKey}-${mission.id}-${index}`,
      title: mission.title(jobTitle),
      description: mission.description,
      affects: mission.affects,
      impact,
      completed: false,
    };
  });
  return missions;
}

export function generateWeeklyMissions(
  weekKey: string,
  onboarding: OnboardingAnswers,
): WeeklyMissionSet {
  return {
    weekKey,
    missions: chooseMissions(weekKey, onboarding),
  };
}

export function createInitialPivotData(): PivotData {
  const now = new Date().toISOString();
  return {
    onboardingComplete: false,
    onboarding: { ...EMPTY_ONBOARDING },
    scores: generateInitialScores(),
    weeklyMissions: generateWeeklyMissions(getWeekKey(), EMPTY_ONBOARDING),
    logs: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function loadPivotData() {
  if (typeof window === "undefined") {
    return createInitialPivotData();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialPivotData();
    }
    const parsed = JSON.parse(raw) as PivotData;
    return sanitizePivotData(parsed);
  } catch {
    return createInitialPivotData();
  }
}

function normalizeScores(scores?: Partial<ScoreState>) {
  const fallback = generateInitialScores();
  return scoreDimensions.reduce<ScoreState>((acc, key) => {
    const value = scores?.[key];
    acc[key] = clampScore(typeof value === "number" ? value : fallback[key]);
    return acc;
  }, {} as ScoreState);
}

function sanitizePivotData(data: Partial<PivotData>): PivotData {
  const now = new Date().toISOString();
  const onboarding: OnboardingAnswers = {
    ...EMPTY_ONBOARDING,
    ...(data.onboarding ?? {}),
  };

  const missions =
    data.weeklyMissions?.missions?.map((mission) => ({
      ...mission,
      completed: Boolean(mission.completed),
    })) ?? generateWeeklyMissions(getWeekKey(), onboarding).missions;

  return {
    onboardingComplete: Boolean(data.onboardingComplete),
    onboarding,
    scores: normalizeScores(data.scores),
    weeklyMissions: {
      weekKey: data.weeklyMissions?.weekKey ?? getWeekKey(),
      missions,
    },
    logs: (data.logs ?? [])
      .slice()
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()),
    createdAt: data.createdAt ?? now,
    updatedAt: data.updatedAt ?? now,
  };
}

export function persistPivotData(data: PivotData) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearPivotData() {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(STORAGE_KEY);
}

export function averageReadiness(scores: ScoreState) {
  const values = Object.values(scores);
  if (values.length === 0) {
    return 0;
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  return clampScore(total / values.length);
}
