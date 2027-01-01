import { useState } from "react";
import { SelectField, TextField } from "../../../design-system/forms/FormControls";
import { unknownRound } from "../data/answers";
import type { Interview } from "../data/answers";
import { today } from "../data/dates";
import { interviewers } from "../data/jobs";
import type { Job } from "../data/jobs";

const other = "Another company";

/** The same four fields for a new interview and for a change to one. */
export function InterviewForm({ id, jobs, role, start, problem, fixed, change }: { id: string; jobs: Job[]; fixed?: boolean; role: string; start: Interview; problem: boolean; change: (interview: Interview) => void }) {
  const [typed, setTyped] = useState(!fixed && !jobs.some(job => job.company === start.company));
  return (
    <div className="phh-form">
      {!fixed && <SelectField id={`${id}-company`} label="Company" value={typed ? other : start.company} onChange={event => {
        const job = jobs.find(({ company }) => company === event.target.value);
        setTyped(!job);
        change({ ...start, company: job?.company ?? "", role: job?.role ?? role });
      }}>
        {jobs.map(job => <option key={job.company} value={job.company}>{job.company}</option>)}
        <option>{other}</option>
      </SelectField>}
      {typed && <TextField id={`${id}-name`} label="Company name" value={start.company} error={problem && !start.company.trim() ? "Add the company name." : undefined} onChange={event => change({ ...start, company: event.target.value })} />}
      <SelectField id={`${id}-round`} label="Round" value={start.round} onChange={event => change({ ...start, round: event.target.value })}>
        {Object.keys(interviewers).map(round => <option key={round}>{round}</option>)}
        <option value={unknownRound}>I don’t know yet</option>
      </SelectField>
      <TextField id={`${id}-date`} label="Date" type="date" min={today} value={start.date} error={problem && !(start.date >= today) ? "Add a date from today on." : undefined} onChange={event => change({ ...start, date: event.target.value })} />
      <TextField id={`${id}-time`} label="Time" optional type="time" value={start.time} onChange={event => change({ ...start, time: event.target.value })} />
    </div>
  );
}
