/** What every job has, whichever test site lists it. */
export interface SiteJob {
  id: string;
  title: string;
  company: string;
  color: string;
  location: string;
  workplace: "On-site" | "Hybrid" | "Remote";
  /** The state the job is in before the tester does anything. */
  state?: string;
  /** How long the description takes to load. */
  descriptionDelay?: number;
  about: string;
  responsibilities: string[];
  requirements: string[];
}
