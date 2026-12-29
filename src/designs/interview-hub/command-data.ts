export type Mode="video"|"voice"|"written"|"assessment";
export type Focus="role"|"job"|"skill"|"resume"|"scenario";
export type Setup={mode:Mode;focus:Focus;role:string;company:string;jobId:string;profileId:string;topic:string;level:"Entry"|"Intermediate"|"Senior";count:number;persona:string};
export type Question={id:string;topic:string;prompt:string;criteria:string[];options?:string[];correct?:number;explanation?:string};
export type Response={text:string;choice?:number;review?:number;recorded?:boolean};
export type Session={id:string;setup:Setup;questions:Question[];answers:Record<string,Response>;index:number;started:number;finished?:number;bookmarks:string[]};
export const modes=[{id:"video",name:"Video interview",desc:"Face-to-face practice",detail:"Camera and microphone",tone:"lavender"},{id:"voice",name:"Voice interview",desc:"Practise speaking naturally",detail:"Microphone only",tone:"sage"},{id:"written",name:"Written interview",desc:"Work through thoughtful answers",detail:"Text-based conversation",tone:"gold"},{id:"assessment",name:"Skill assessment",desc:"Test your understanding",detail:"Multiple-choice questions",tone:"mineral"}] as const;
export const focusOptions=[{id:"role",name:"Any role",desc:"Technical or non-technical"},{id:"job",name:"Specific job",desc:"Use a tracked application"},{id:"skill",name:"A skill",desc:"Choose a topic to improve"},{id:"resume",name:"Resume Defence",desc:"Explain your own contributions"},{id:"scenario",name:"Scenario practice",desc:"Handle a workplace situation"}] as const;
const common: Omit<Question,"id">[]=[
 {topic:"Career introduction",prompt:"Introduce yourself and explain how your experience prepares you for this role.",criteria:["Relevant experience","Clear connection to role","Concise structure"]},
 {topic:"Problem-solving",prompt:"Describe a difficult problem you solved. What did you consider and how did you validate the result?",criteria:["Specific situation","Reasoned actions","Evidence of outcome"]},
 {topic:"Collaboration",prompt:"Tell me about a disagreement with a colleague or stakeholder. How did you handle it?",criteria:["Respectful communication","Trade-offs","Concrete outcome"]},
 {topic:"Prioritization",prompt:"Two important tasks are due at the same time. How would you prioritize and communicate your decision?",criteria:["Impact and urgency","Stakeholder communication","Realistic next steps"]},
 {topic:"Learning",prompt:"Describe a skill you had to learn quickly. How did you apply it and check your progress?",criteria:["Learning approach","Practical application","Reflection"]},
 {topic:"Reflection",prompt:"Tell me about a mistake you made and what you changed afterward.",criteria:["Ownership","Corrective action","Learning"]},
 {topic:"Decision-making",prompt:"How would you make a decision when the available information is incomplete?",criteria:["Assumptions","Risk management","Validation"]},
 {topic:"Impact",prompt:"Describe a contribution you are proud of. What evidence shows the impact of your work?",criteria:["Personal contribution","Evidence","Relevance"]},
 {topic:"Feedback",prompt:"How have you responded to critical feedback in a professional setting?",criteria:["Openness","Action","Result"]},
 {topic:"Role fit",prompt:"What would you prioritize in your first month in this position?",criteria:["Understand expectations","Stakeholder alignment","Measurable goal"]},
];
const assessments:Omit<Question,"id">[]=[
 {topic:"Prioritization",prompt:"Two stakeholders request urgent work, but capacity allows only one task. What is the best first step?",options:["Promise both tasks without checking capacity","Compare urgency, impact and dependencies with the stakeholders","Choose the task from the most senior person","Delay both until someone follows up"],correct:1,explanation:"Clarifying impact, urgency and dependencies makes the trade-off transparent.",criteria:[]},
 {topic:"Communication",prompt:"You discover that a deadline is at risk. What should you do first?",options:["Hide the delay until the deadline","Blame a colleague","Notify affected stakeholders with facts, options and a revised estimate","Promise a date without checking"],correct:2,explanation:"Timely, factual communication allows stakeholders to make informed decisions.",criteria:[]},
 {topic:"Evidence",prompt:"Which answer best supports an achievement?",options:["A specific contribution with a credible measurement and context","A large number with no source","A description of the team's work without your role","A generic claim of being excellent"],correct:0,explanation:"Specific, contextual evidence is more useful than unsupported claims.",criteria:[]},
 {topic:"Learning",prompt:"You receive feedback that your approach is not working. What is the strongest response?",options:["Ignore it","Argue that the feedback is wrong","Abandon the task","Clarify the feedback, test a change and review the outcome"],correct:3,explanation:"Clarification and a testable change create a useful improvement cycle.",criteria:[]},
 {topic:"Judgment",prompt:"A request involves information you do not have permission to access. What is the best action?",options:["Access it anyway","Check the relevant policy and request authorized access","Ask someone to share their password","Copy the information into a public tool"],correct:1,explanation:"Use approved access paths and respect information boundaries.",criteria:[]},
];
export function buildQuestions(setup:Setup):Question[]{
 const list=setup.mode==="assessment"?assessments:common;
 const items=list.slice(0,setup.count).map(q=>({...q}));
 if(setup.mode!=="assessment"){
  if(setup.focus==="resume")items[0]={topic:"Resume Defence",prompt:"Choose a specific achievement from your selected resume. Explain your contribution, measurement and evidence.",criteria:["Actual contribution","Measurement method","Evidence and limitations"]};
  else if(setup.focus==="skill")items[0]={topic:setup.topic||"Skill practice",prompt:"Describe a real example of using "+(setup.topic||"this skill")+". How did you judge the result?",criteria:["Accurate context","Practical reasoning","Evidence"]};
  else if(setup.focus==="scenario")items[0]={topic:"Workplace scenario",prompt:"A stakeholder rejects your proposed approach shortly before a deadline. How would you respond as a "+setup.role+"?",criteria:["Understand concern","Propose options","Agree next steps"]};
  else if(setup.focus==="job")items[0]={topic:"Job fit",prompt:"How would your experience help you succeed as "+setup.role+(setup.company?" at "+setup.company:"")+"?",criteria:["Relevant evidence","Role connection","Specific contribution"]};
  else items[0]={...items[0],prompt:"Introduce yourself for a "+setup.role+" interview. What relevant experience would you highlight?"};
  if(setup.topic.trim()&&items.length>1)items[1]={topic:setup.topic,prompt:"Explain how you would apply "+setup.topic+" in a realistic situation relevant to "+setup.role+". What trade-offs would you consider?",criteria:["Context","Reasoning","Trade-offs"]};
 }
 return items.map((q,i)=>({...q,id:"q"+(i+1)}));
}
export const answered=(session:Session,q:Question)=>{const a=session.answers[q.id];return !!a&&(q.options?a.choice!==undefined:!!a.text.trim()||!!a.recorded);};
export const completedCount=(s:Session)=>s.questions.filter(q=>answered(s,q)).length;
export function assessmentScore(s:Session){return s.setup.mode==="assessment"&&s.questions.length?Math.round(100*s.questions.filter(q=>q.options&&s.answers[q.id]?.choice===q.correct).length/s.questions.length):null;}
const key="reskit:interview-command:v1";
let memory:Session[]|undefined;
export function readCommandSessions():Session[]{if(memory)return structuredClone(memory);try{const parsed=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(parsed))memory=parsed;}catch{/* use session memory */}return structuredClone(memory??[]);}
export function saveCommandSession(s:Session){const all=readCommandSessions().filter(x=>x.id!==s.id);memory=[structuredClone(s),...all];try{localStorage.setItem(key,JSON.stringify(memory));return true;}catch{return false;}}
export function removeCommandSession(id:string){memory=readCommandSessions().filter(s=>s.id!==id);try{localStorage.setItem(key,JSON.stringify(memory));return true;}catch{return false;}}
