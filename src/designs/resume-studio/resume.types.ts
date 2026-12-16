export type SectionKind = "personal" | "summary" | "experience" | "education" | "skills" | "projects" | "certifications" | "links" | "preferences" | "languages" | "awards" | "volunteer" | "custom";
export type ResumeRecord = { id: string; values: Record<string, string>; current?: boolean };
export type ResumeSection = { id: string; kind: SectionKind; title: string; visible: boolean; records: ResumeRecord[] };
export type FieldSpec = { key: string; label: string; placeholder?: string; type?: "email" | "tel" | "url" | "month"; multiline?: boolean; polish?: boolean };
export type ResumeSettings = { template: "modern" | "classic" | "compact"; font: string; fontSize: number; headingSize: number; lineHeight: number; sectionSpacing: number; margin: number; dateFormat: "short" | "long" | "numeric"; bullet: "disc" | "dash" | "square"; accent: string };
export type ResumeDocument = { title: string; sections: ResumeSection[]; settings: ResumeSettings };
export type CareerProfile = { id: string; name: string; sections: ResumeSection[] };
