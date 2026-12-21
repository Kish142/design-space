export type ExtensionJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: string;
  employment: string;
  minExperience: string;
  salary: string;
  source: string;
  url: string;
  description: string;
  requiredSkills: string[];
};

export type MatchInsights = {
  score: number | null;
  matched: string[];
  missing: string[];
  experienceYears: number | null;
  experienceScore: number | null;
  experienceResult: "meets" | "partial" | "unknown";
  roleResult: "strong" | "partial" | "not-found" | "unknown";
  roleScore: number | null;
};
