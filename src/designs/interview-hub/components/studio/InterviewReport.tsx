import { useState } from "react";
import { BookOpen, Lightbulb, RotateCcw, ThumbsUp } from "lucide-react";
import type { AnswerMode } from "../../boss.types";
import { clock } from "../../boss-data";
import type { Moment, Setup, StudioJob } from "../../studio.types";
import { deliveryOf, interviewRating, levelLabels, paceRange, ratingWord, schedule, seatFor, splitFillers } from "../../studio-data";
import type { Preview } from "../HubShell";
import { MomentRibbon, PageTop, Rating } from "./StudioParts";

const tabs = ["Summary", "Questions", "Feedback", "Transcript"] as const;
type Tab = (typeof tabs)[number];

function Delivery({ moments, label, mode }: { moments: Moment[]; label: string; mode: AnswerMode }) {
  const { pace, camera, fillers, hedges } = deliveryOf(moments);
  const place = Math.min(100, Math.max(0, ((pace - 80) / 120) * 100));
  const paceNote = pace < paceRange[0] ? "A little slow" : pace > paceRange[1] ? "A little fast" : "Comfortable";
  return (
    <aside className="st-card st-delivery" aria-labelledby="st-delivery-title" data-design-id="st-delivery" data-design-name="Communication and behaviour">
      <h2 id="st-delivery-title">Communication</h2><p>{label}</p>
      <dl>
        {mode !== "written" && <div><dt>Speaking pace</dt><dd>{paceNote}</dd><dd className="st-pace" aria-hidden="true"><i /><s style={{ left: `${place}%` }} /></dd><dd>{pace} words a minute. Aim for {paceRange[0]} to {paceRange[1]}.</dd></div>}
        {mode === "video" && <div><dt>Looking at camera</dt><dd>{camera}%</dd><dd className="st-bar" aria-hidden="true"><i style={{ width: `${camera}%` }} /></dd><dd>{camera >= 70 ? "Steady eye contact." : "Look at the camera when you make a key point."}</dd></div>}
        <div><dt>Confident wording</dt><dd>{hedges ? `${hedges} unsure ${hedges === 1 ? "phrase" : "phrases"}` : "Clear"}</dd><dd>{hedges ? "Say what you did without “I think” or “maybe”." : "You stated things directly."}</dd></div>
        <div><dt>Tone and filler words</dt><dd>Polite, {fillers} {fillers === 1 ? "filler" : "fillers"}</dd><dd>{fillers ? "Pause silently instead of saying “um”." : "No filler words in this part."}</dd></div>
      </dl>
      <small>Based on {mode === "video" ? "words, timing and where you look" : mode === "voice" ? "words and timing" : "your words"}. We don't judge emotions, looks or accent.</small>
    </aside>
  );
}

export function InterviewReport({ job, setup, date, onBack, onRetry, preview }: { job: StudioJob; setup: Setup; date: string; onBack: () => void; onRetry: (momentId?: string) => void; preview: Preview }) {
  const moments = job.moments.filter(moment => setup.momentIds.includes(moment.id));
  const [tab, setTab] = useState<Tab>("Summary");
  const [picked, setPicked] = useState<string>();
  const shown = picked ? moments.filter(moment => moment.id === picked) : moments;
  const ranked = [...moments].sort((a, b) => b.rating - a.rating);
  const best = ranked[0];
  const weakest = ranked[ranked.length - 1];
  const rating = interviewRating(moments);
  const times = Object.fromEntries(schedule(moments, setup.minutes).map(item => [item.moment.id, item.start]));
  const focus = moments.find(moment => moment.id === picked);

  return (
    <div className="st">
      <PageTop title="Interview report" note={`${setup.role || job.role} · ${date} · ${levelLabels[setup.level]} · ${setup.minutes} min`} onBack={onBack}>
        <button type="button" className="st-secondary" onClick={() => onRetry()}><RotateCcw size={15} aria-hidden="true" /> Practise again</button>
      </PageTop>
      <section className="st-card st-verdict" aria-labelledby="st-verdict-title" data-design-id="st-verdict" data-design-name="Rating and key moments">
        <div><Rating value={focus?.rating ?? rating} size="lg" /><h2 id="st-verdict-title">{focus ? focus.label : ratingWord(rating)}</h2></div>
        <div><header><h3>Key moments</h3>{picked && <button type="button" className="ih-text-link" onClick={() => setPicked(undefined)}>Show whole interview</button>}</header><MomentRibbon moments={moments} minutes={setup.minutes} rated current={picked} onPick={id => setPicked(id === picked ? undefined : id)} /></div>
      </section>
      <div className="st-report">
        <section className="st-card st-notes" aria-labelledby="st-notes-title" data-design-id="st-notes" data-design-name="AI interview notes">
          <header><h2 id="st-notes-title">Interview notes</h2><div role="tablist" aria-label="Interview notes">{tabs.map(item => <button key={item} type="button" role="tab" id={`st-tab-${item}`} aria-selected={tab === item} aria-controls="st-tabpanel" onClick={() => setTab(item)}>{item}</button>)}</div></header>
          <div id="st-tabpanel" role="tabpanel" aria-labelledby={`st-tab-${tab}`}>
            {tab === "Summary" && (focus ? (
              <div className="st-summary"><p className="st-lead">{focus.good}</p><div className="st-highlight" data-tone="fix"><Lightbulb size={19} aria-hidden="true" /><div><h3>Work on this</h3><p>{focus.next}</p></div></div></div>
            ) : (
              <div className="st-summary">
                <p className="st-lead">You were strongest in {best.label.toLowerCase()}.{weakest !== best && ` Practise ${weakest.label.toLowerCase()} next.`}</p>
                <div className="st-highlight" data-tone="good"><ThumbsUp size={19} aria-hidden="true" /><div><h3>{best.label}, {best.rating.toFixed(1)}</h3><p>{best.good}</p></div></div>
                {weakest !== best && <div className="st-highlight" data-tone="fix"><Lightbulb size={19} aria-hidden="true" /><div><h3>{weakest.label}, {weakest.rating.toFixed(1)}</h3><p>{weakest.next}</p></div><button type="button" className="st-primary" onClick={() => onRetry(weakest.id)}>Practise this part</button></div>}
              </div>
            ))}
            {tab === "Questions" && <ol className="st-qlist">{shown.map(moment => <li key={moment.id}><Rating value={moment.rating} size="sm" /><div><h3>{moment.question}</h3><p>{seatFor(job, moment, setup.seatIds).name} · {moment.label}</p></div><button type="button" className="ih-text-link" onClick={() => preview("Saved to your story bank", "The story bank screen is not designed yet.")}><BookOpen size={15} aria-hidden="true" /> Save answer</button></li>)}</ol>}
            {tab === "Feedback" && <ul className="st-flist">{shown.map(moment => <li key={moment.id}><h3>{moment.label}</h3><p><ThumbsUp size={16} aria-hidden="true" />{moment.good}</p><p data-tone="fix"><Lightbulb size={16} aria-hidden="true" />{moment.next}</p></li>)}</ul>}
            {tab === "Transcript" && <ol className="st-script">{shown.map(moment => <li key={moment.id}><time>{clock(times[moment.id])}</time><div><p><b>{seatFor(job, moment, setup.seatIds).name}</b>{moment.question}</p><p><b>You</b>{splitFillers(moment.sample).map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part)}</p></div></li>)}</ol>}
          </div>
          <small>Sample report. The marked words in the transcript are fillers or unsure phrases.</small>
        </section>
        <Delivery moments={shown} label={focus ? focus.label : "Whole interview"} mode={setup.mode} />
      </div>
    </div>
  );
}
