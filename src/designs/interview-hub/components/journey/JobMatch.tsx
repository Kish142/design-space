import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, BookOpen, Check, CircleDashed, FileText, Mic, PencilLine, X } from "lucide-react";
import type { JourneyJob, JourneyView, Requirement, Story } from "../../journey.types";
import { claimsFor } from "../../journey-data";
import { claimLabels } from "../../prep-data";
import type { ResumeClaim } from "../../prep.types";
import { SayIt } from "./SayIt";
import "./explore.css";
import "./job-match.css";

type Skill = Requirement & { claim?: ResumeClaim; story?: Story; note?: string; ready: boolean };

/** Things most people want to know. We only check whether the text mentions them. */
const basics: { label: string; said: RegExp; ask: string }[] = [
  { label: "Pay", said: /salary|\bpay\b|\bctc\b|\blpa\b|[₹$£€]/i, ask: "What is the pay range for this role?" },
  { label: "Working hours", said: /\bhours\b|full.time|part.time|\bnights?\b|rota|flexible/i, ask: "What does a normal week look like?" },
  { label: "Place of work", said: /remote|hybrid|on.?site|\boffice\b|relocat/i, ask: "Where would I work, and how often?" },
  { label: "Team size", said: /team of|team size|\d+ (people|developers|nurses|engineers)/i, ask: "Who would I work with every day?" },
];

/** Splits the text so each word we recognise can be pressed. */
function pieces(ad: string, skills: Skill[]): { text: string; skill?: Skill }[] {
  const words = skills.flatMap(skill => skill.words);
  if (!words.length) return [{ text: ad }];
  return ad.split(new RegExp(`(\\w*(?:${words.join("|")})\\w*)`, "gi")).map((text, index) => ({ text, skill: index % 2 ? skills.find(item => item.words.some(word => text.toLowerCase().includes(word))) : undefined }));
}

/** The proof for one skill, the question it leads to, and a place to practise it. */
function Detail({ skill, onNote, onView, jobId }: { skill: Skill; onNote: (text: string) => void; onView: (view: JourneyView) => void; jobId: string }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const [saying, setSaying] = useState(false);
  return (
    <section className="cin-card cin-detail" aria-labelledby="cin-skill" data-design-id="cin-detail" data-design-name="Proof and question">
      <header><h3 id="cin-skill">{skill.skill}</h3>{saying && <button type="button" onClick={() => setSaying(false)}><X size={16} aria-hidden="true" /> Close</button>}</header>
      {saying ? <div className="cin-say"><SayIt questions={[skill.question]} /></div> : <>
        <div className="cin-part">
          <h4>Your proof</h4>
          {skill.claim ? <><p className="cin-proof"><FileText size={18} aria-hidden="true" /><span>{skill.claim.text}<small>From your resume. {claimLabels[skill.claim.status]}.</small></span></p><button type="button" className="ih-text-link" onClick={() => navigate(`/designs/interview-hub/resume-defence?variant=${jobId}`)}>Defend this line</button></>
            : skill.story ? <><p className="cin-proof"><BookOpen size={18} aria-hidden="true" /><span>{skill.story.title}<small>{skill.story.result}</small></span></p><button type="button" className="ih-text-link" onClick={() => onView("stories")}>Open my stories</button></>
            : skill.note ? <><p className="cin-proof"><PencilLine size={18} aria-hidden="true" /><span>{skill.note}<small>Your note</small></span></p><button type="button" className="ih-text-link" onClick={() => onView("stories")}>Turn it into a story</button></>
            : <form onSubmit={event => { event.preventDefault(); if (draft.trim()) onNote(draft.trim()); }}><label htmlFor="cin-note">Nothing in your resume or stories shows this yet. What have you done?</label><textarea id="cin-note" rows={3} value={draft} placeholder="Write one true example" onChange={event => setDraft(event.target.value)} /><button type="submit" className="st-secondary" disabled={!draft.trim()}><Check size={16} aria-hidden="true" /> Use this as my proof</button></form>}
        </div>
        <div className="cin-part">
          <h4>They may ask</h4>
          <p className="cin-ask">“{skill.question}”</p>
          <button type="button" className="st-primary" onClick={() => setSaying(true)}><Mic size={16} aria-hidden="true" /> Answer it in 60 seconds</button>
        </div>
      </>}
    </section>
  );
}

/** Reads the job description with you: what they want, what you can prove, and what the text leaves out. */
export function JobMatch({ data, stories, notes, onNote, onView }: { data: JourneyJob; stories: Story[]; notes: Record<string, string>; onNote: (skill: string, text: string) => void; onView: (view: JourneyView) => void }) {
  const [ad, setAd] = useState(data.jobAd);
  const [draft, setDraft] = useState<string>();
  const claims = claimsFor(data.id);
  const skills: Skill[] = data.requirements.filter(item => item.words.some(word => ad.toLowerCase().includes(word))).map(item => {
    const claim = claims.find(entry => entry.id === item.claimId);
    const story = stories.find(entry => entry.id === item.storyId);
    return { ...item, claim, story, note: notes[item.skill], ready: Boolean(claim || story || notes[item.skill]) };
  });
  const [picked, setPicked] = useState(() => (skills.find(item => !item.ready) ?? skills[0])?.skill);
  const skill = skills.find(item => item.skill === picked) ?? skills[0];
  const gaps = skills.filter(item => !item.ready).length;
  const missing = basics.filter(item => !item.said.test(ad));

  return (
    <div className="exp cin">
      <section aria-labelledby="cin-title" data-design-id="cin-skills" data-design-name="What they want">
        <header><h2 id="cin-title">What this job will ask you to prove</h2>{skills.length > 0 && <p aria-live="polite">{gaps ? `You have proof for ${skills.length - gaps} of ${skills.length} things they want.` : `You have proof for all ${skills.length} things they want.`}</p>}</header>
        {skills.length > 0 && <ul className="cin-skills">{skills.map(item => <li key={item.skill}><button type="button" aria-pressed={item.skill === skill?.skill} onClick={() => setPicked(item.skill)}><i aria-hidden="true">{item.ready ? <Check size={19} strokeWidth={3} /> : <CircleDashed size={20} />}</i><span><strong>{item.skill}</strong>{item.ready ? "You have proof" : "No proof yet"}</span></button></li>)}</ul>}
      </section>

      <div className="cin-main">
        <section className="cin-card cin-ad" aria-labelledby="cin-ad-title" data-design-id="cin-ad" data-design-name="Job description">
          <header><h3 id="cin-ad-title">The job description</h3>{draft === undefined && <button type="button" onClick={() => setDraft(ad)}><PencilLine size={15} aria-hidden="true" /> Change it</button>}</header>
          {draft === undefined ? <>
            <p className="cin-text">{pieces(ad, skills).map(({ text, skill: found }, index) => found ? <button key={index} type="button" data-ready={found.ready} aria-pressed={found.skill === skill?.skill} aria-label={`${text}, ${found.ready ? "you have proof" : "no proof yet"}`} onClick={() => setPicked(found.skill)}>{text}</button> : text)}</p>
            {skills.length > 0 && <footer><span data-ready="true">You have proof</span><span data-ready="false">No proof yet</span></footer>}
          </> : <form onSubmit={event => { event.preventDefault(); if (draft.trim()) { setAd(draft.trim()); setDraft(undefined); } }}>
            <textarea aria-labelledby="cin-ad-title" rows={9} value={draft} placeholder="Paste the job description" onChange={event => setDraft(event.target.value)} />
            <div><button type="submit" className="st-primary" disabled={!draft.trim()}>Read it <ArrowRight size={15} aria-hidden="true" /></button><button type="button" className="st-secondary" onClick={() => setDraft(undefined)}>Cancel</button></div>
          </form>}
          <small>This preview only looks for a few words. Nothing is uploaded.</small>
        </section>
        {skill ? <Detail key={`${skill.skill}-${skill.ready}`} skill={skill} jobId={data.id} onNote={text => onNote(skill.skill, text)} onView={onView} />
          : <section className="cin-card cin-detail"><h3>We didn't find a skill in this text</h3><p>Paste more of the job description, with the part about what you will do.</p></section>}
      </div>

      {missing.length > 0 && <section className="cin-card cin-missing" aria-labelledby="cin-missing-title" data-design-id="cin-missing" data-design-name="Questions to ask them">
        <h3 id="cin-missing-title">It doesn't mention these, so ask them</h3>
        <ul>{missing.map(item => <li key={item.label}><strong>{item.label}</strong><span>“{item.ask}”</span></li>)}</ul>
      </section>}
    </div>
  );
}
