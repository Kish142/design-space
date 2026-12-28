import { ApplicationDateField } from "./FollowUpCalendar";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { TextAreaField, TextField, SelectField } from "../../../design-system/forms/FormControls";
import { statusLabels, sources } from "../application-data";
import { applicationStatuses } from "../application.types";
import type { JobApplication } from "../application.types";
import type { CareerProfile } from "../../resume-studio/resume.types";

export function ApplicationForm({draft,onChange,onSave,onCancel,editing,error,profiles,customDates=false}:{draft:JobApplication;onChange:(draft:JobApplication)=>void;onSave:()=>void;onCancel:()=>void;editing:boolean;error:string;profiles:CareerProfile[];customDates?:boolean}){
 const change=<K extends keyof JobApplication>(key:K,value:JobApplication[K])=>onChange({...draft,[key]:value});
 return <FormDialog headerTone="neutral" title={editing?"Edit application":"Add application"} description={editing?"Update job information, contacts and application tracking details.":"Save a job opportunity and track its progress in your workspace."} submitLabel={editing?"Save changes":"Add application"} onSubmit={onSave} onCancel={onCancel}>
   <div className="ja-form">
     <h3>Job information</h3>
     <div className="ja-form-pair">
       <TextField label="Company name" required value={draft.company} onChange={e=>change("company",e.target.value)} placeholder="e.g. Northstar Labs"/>
       <TextField label="Job title" required value={draft.title} onChange={e=>change("title",e.target.value)} placeholder="e.g. Frontend Developer"/>
       <TextField label="Location" optional value={draft.location} onChange={e=>change("location",e.target.value)} placeholder="City"/>
       <SelectField label="Work mode" optional value={draft.workMode} onChange={e=>change("workMode",e.target.value)}><option value="">Select</option>{["Hybrid","Remote","On-site"].map(item=><option key={item}>{item}</option>)}</SelectField>
       <SelectField label="Employment type" optional value={draft.employment} onChange={e=>change("employment",e.target.value)}><option value="">Select</option>{["Full-time","Part-time","Contract","Internship","Freelance"].map(item=><option key={item}>{item}</option>)}</SelectField>
       <SelectField label="Application source" optional value={draft.source} onChange={e=>change("source",e.target.value)}><option value="">Select</option>{sources.map(item=><option key={item}>{item}</option>)}</SelectField>
       <TextField label="Job posting URL" optional type="url" value={draft.jobUrl} onChange={e=>change("jobUrl",e.target.value)} placeholder="https://..."/>
       <TextField label="Company logo URL" optional type="url" value={draft.logoUrl} onChange={e=>change("logoUrl",e.target.value)} placeholder="https://..."/>
     </div>
     <TextAreaField label="Job description" rows={4} optional value={draft.description} onChange={e=>change("description",e.target.value)} help="Paste the job posting or summarize its key requirements."/>
     <hr/><h3>Application tracking</h3>
     <div className="ja-form-pair">
       <SelectField label="Status" value={draft.status} onChange={e=>change("status",e.target.value as JobApplication["status"])}>{applicationStatuses.map(status=><option value={status} key={status}>{statusLabels[status]}</option>)}</SelectField>
       {customDates?<ApplicationDateField label="Applied date" required value={draft.appliedDate} onChange={date=>change("appliedDate",date)}/>:<TextField label="Applied date" required type="date" value={draft.appliedDate} onChange={e=>change("appliedDate",e.target.value)}/>}
       <SelectField label="Resume profile" optional value={draft.resumeProfileId} onChange={e=>change("resumeProfileId",e.target.value)}><option value="">Not linked</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}{draft.resumeProfileId&&!profiles.some(p=>p.id===draft.resumeProfileId)&&<option value={draft.resumeProfileId}>Unavailable profile</option>}</SelectField>
       {customDates?<ApplicationDateField label="Follow-up date" value={draft.followUp} onChange={date=>change("followUp",date)}/>:<TextField label="Follow-up date" optional type="date" value={draft.followUp} onChange={e=>change("followUp",e.target.value)}/>}
     </div>
     <hr/><h3>Recruiter contact</h3>
     <div className="ja-form-pair">
       <TextField label="Contact name" optional value={draft.contact} onChange={e=>change("contact",e.target.value)}/>
       <TextField label="Contact role" optional value={draft.contactRole} onChange={e=>change("contactRole",e.target.value)} placeholder="e.g. Talent acquisition"/>
     </div>
     <div className="ja-form-pair">
       <TextField label="Contact email" optional type="email" value={draft.contactEmail} onChange={e=>change("contactEmail",e.target.value)} placeholder="name@company.com"/>
       <TextField label="Contact phone" optional type="tel" value={draft.contactPhone} onChange={e=>change("contactPhone",e.target.value)} placeholder="+91 XXXXX XXXXX" help="Include the country code when applicable."/>
     </div>
     <TextAreaField label="Private notes" optional rows={3} value={draft.notes} onChange={e=>change("notes",e.target.value)} help="Record useful context, recruiter conversations or next steps."/>
     {error&&<p className="ja-error" role="alert">{error}</p>}
   </div>
 </FormDialog>;
}
