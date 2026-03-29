import type { OnboardingAnswers, ScoreDimension, ScoreState } from "@/lib/types";

export const STORAGE_KEY = "the-pivot-data-v1";

export const SCORE_LABELS: Record<ScoreDimension, string> = {
  financialRunway: "Financial Runway",
  skillsExtracted: "Skills Extracted",
  networkLeveraged: "Network Leveraged",
  audienceBuilt: "Audience Built",
};

export const SCORE_EMOJI: Record<ScoreDimension, string> = {
  financialRunway: "💰",
  skillsExtracted: "🧠",
  networkLeveraged: "🤝",
  audienceBuilt: "📣",
};

export const EMPTY_ONBOARDING: OnboardingAnswers = {
  jobTitleIndustry: "",
  dayToDay: "",
  pivotTarget: "",
  quitDate: "",
  biggestFear: "",
  skillsUsed: "",
};

export const ONBOARDING_STEPS: {
  key: keyof OnboardingAnswers;
  question: string;
  type: "text" | "textarea" | "date";
  placeholder: string;
}[] = [
  {
    key: "jobTitleIndustry",
    question: "What is your current job title and industry?",
    type: "text",
    placeholder: "Example: Senior Product Manager in fintech",
  },
  {
    key: "dayToDay",
    question: "What do you actually do day-to-day? Be specific.",
    type: "textarea",
    placeholder: "List the meetings, decisions, and work you actually do.",
  },
  {
    key: "pivotTarget",
    question: "What are you pivoting toward?",
    type: "textarea",
    placeholder: "Name the role, direction, or business you are moving toward.",
  },
  {
    key: "quitDate",
    question: "What is your target quit date?",
    type: "date",
    placeholder: "",
  },
  {
    key: "biggestFear",
    question: "What is your biggest fear about leaving?",
    type: "textarea",
    placeholder: "Say the uncomfortable part out loud.",
  },
  {
    key: "skillsUsed",
    question: "What skills do you use at your current job?",
    type: "textarea",
    placeholder: "Capture the skills you can monetize elsewhere.",
  },
];

export const MISSION_POOL: {
  id: string;
  affects: ScoreDimension;
  title: (jobTitle: string) => string;
  description: string;
  impactRange: [number, number];
}[] = [
  {
    id: "meeting-lead",
    affects: "skillsExtracted",
    title: (jobTitle) => `Lead the next team meeting in your role as ${jobTitle}.`,
    description: "You need public reps and leadership proof before you leave.",
    impactRange: [5, 8],
  },
  {
    id: "document-process",
    affects: "skillsExtracted",
    title: () => "Document one process you own at work this week.",
    description: "This is portfolio evidence, not busywork.",
    impactRange: [5, 9],
  },
  {
    id: "warm-network",
    affects: "networkLeveraged",
    title: () => "Send one message to a professional contact outside your company.",
    description: "Warm the network now, not when you're desperate.",
    impactRange: [4, 7],
  },
  {
    id: "burn-rate",
    affects: "financialRunway",
    title: () => "Calculate your exact monthly burn rate.",
    description: "A quit date without runway math is fantasy.",
    impactRange: [6, 10],
  },
  {
    id: "pivot-research",
    affects: "networkLeveraged",
    title: () =>
      "Research one person who made the exact pivot you want, then DM them.",
    description: "Proof beats hope. Learn from someone already there.",
    impactRange: [5, 8],
  },
  {
    id: "public-content",
    affects: "audienceBuilt",
    title: (jobTitle) =>
      `Post one public insight about your ${jobTitle} expertise this week.`,
    description: "You need distribution before your paycheck disappears.",
    impactRange: [5, 9],
  },
  {
    id: "savings-transfer",
    affects: "financialRunway",
    title: () => "Set an automatic transfer to your exit fund.",
    description: "Tiny weekly moves beat dramatic promises.",
    impactRange: [4, 8],
  },
  {
    id: "authority-thread",
    affects: "audienceBuilt",
    title: () => "Write one short thread teaching something you know cold.",
    description: "Authority compounds in public.",
    impactRange: [4, 7],
  },
];

export const INITIAL_SCORE_RANGE: [number, number] = [10, 25];
