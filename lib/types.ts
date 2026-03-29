export type ScoreDimension =
  | "financialRunway"
  | "skillsExtracted"
  | "networkLeveraged"
  | "audienceBuilt";

export type OnboardingAnswers = {
  jobTitleIndustry: string;
  dayToDay: string;
  pivotTarget: string;
  quitDate: string;
  biggestFear: string;
  skillsUsed: string;
};

export type ScoreState = Record<ScoreDimension, number>;

export type Mission = {
  id: string;
  title: string;
  description: string;
  affects: ScoreDimension;
  impact: number;
  completed: boolean;
  completedAt?: string;
};

export type WeeklyMissionSet = {
  weekKey: string;
  missions: Mission[];
};

export type MissionLogEntry = {
  id: string;
  missionId: string;
  missionTitle: string;
  affects: ScoreDimension;
  impact: number;
  completedAt: string;
  totalAfter: number;
};

export type PivotData = {
  onboardingComplete: boolean;
  onboarding: OnboardingAnswers;
  scores: ScoreState;
  weeklyMissions: WeeklyMissionSet;
  logs: MissionLogEntry[];
  createdAt: string;
  updatedAt: string;
};
