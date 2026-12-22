export const applicationStatuses=["applied","shortlisted","interviewing","offer","rejected","accepted","on-hold","withdrawn"] as const;
export type ApplicationStatus=typeof applicationStatuses[number];
export type ApplicationEvent={status:ApplicationStatus;at:string};
export type JobApplication={
 entries?: DetailEntry[]; documents?: Partial<Record<"Resume" | "Cover letter", SubmittedFile>>; experience?: string; salary?: string;
 id:string;company:string;logoUrl:string;title:string;description:string;location:string;workMode:string;employment:string;
 contact:string;contactRole:string;contactEmail:string;contactPhone:string;status:ApplicationStatus;appliedDate:string;source:string;jobUrl:string;
 applicationMethod?:"auto"|"manual";resumeProfileId:string;followUp:string;notes:string;history:ApplicationEvent[];
};
export type ApplicationFilter="all"|ApplicationStatus;

export type DetailEntry = {
  id: string;
  kind: "note" | "reminder" | "activity" | "contact";
  title: string;
  body: string;
  at: string;
  pinned?: boolean;
  email?: string;
  phone?: string;
  url?: string;
};
export type SubmittedFile = { name: string; data: string; size: number; date: string };
