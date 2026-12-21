import type { ResumeSettings } from "./resume.types";
import { templateDefaults } from "./templates";

export const defaultResumeSettings:ResumeSettings={
 template:"modern",font:"Arial",fontSize:10.5,headingSize:12,lineHeight:1.35,
 sectionSpacing:14,margin:42,dateFormat:"short",bullet:"disc",accent:"#044635",
};

export const layoutPresets=[
 {id:"compact",label:"Compact",lineHeight:1.2,sectionSpacing:8,margin:32},
 {id:"balanced",label:"Balanced",lineHeight:1.35,sectionSpacing:14,margin:42},
 {id:"spacious",label:"Spacious",lineHeight:1.55,sectionSpacing:22,margin:54},
] as const;

export function getLayoutPreset(settings:ResumeSettings){
 return layoutPresets.find(p=>p.lineHeight===settings.lineHeight&&p.sectionSpacing===settings.sectionSpacing&&p.margin===settings.margin)?.id;
}

export function resetResumeSettings(settings:ResumeSettings):ResumeSettings{
 // Template selection is managed separately in the preview toolbar.
 return {...defaultResumeSettings,...templateDefaults(settings.template),accent:defaultResumeSettings.accent} as ResumeSettings;
}
