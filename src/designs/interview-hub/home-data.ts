import { useState } from "react";

export const useJob = <T extends { id: string }>(jobs: T[]) => {
  const [jobId, setJobId] = useState(jobs[0].id);
  return [jobs.find(job => job.id === jobId) ?? jobs[0], setJobId] as const;
};

export const defencePath = (jobId: string) => `/designs/interview-hub/resume-defence?variant=${jobId}`;
