import { useState } from "react";
import { BookOpen, FileText, TriangleAlert } from "lucide-react";
import type { JourneyJob, JourneyView } from "../../journey.types";
import { claimsFor } from "../../journey-data";
import type { Story } from "../../journey.types";

export function Intelligence({ data, stories, onView }: { data: JourneyJob; stories: Story[]; onView: (view: JourneyView) => void }) {
  const [ad, setAd] = useState(data.jobAd);
  const claims = claimsFor(data.id);
  const found = data.requirements.filter(item => item.words.some(word => ad.toLowerCase().includes(word)));
  const rows = found.map(item => ({ ...item, claim: claims.find(claim => claim.id === item.claimId), story: stories.find(story => story.id === item.storyId) }));
  const gaps = rows.filter(row => !row.claim && !row.story).length;
  return (
    <>
      <header className="ivj-pagehead"><div><h2>Career Intelligence</h2><p>Questions come from this job and your own background, not only a job title.</p></div></header>
      <div className="ivj-intel">
        <section className="st-card" data-design-id="ivj-ad" data-design-name="Job description">
          <label htmlFor="ivj-ad">Job description</label>
          <textarea id="ivj-ad" rows={9} value={ad} onChange={event => setAd(event.target.value)} />
          <h3>What we read from you</h3>
          <ul><li><FileText size={15} aria-hidden="true" />{claims.length} resume lines</li><li><BookOpen size={15} aria-hidden="true" />{stories.length} career stories</li></ul>
          <small>This preview matches keywords only. Nothing is uploaded.</small>
        </section>
        <section className="st-card ivj-match" aria-labelledby="ivj-match-title" data-design-id="ivj-match" data-design-name="Job match">
          <h2 id="ivj-match-title">{rows.length ? `${rows.length} things they ask for, ${gaps} without evidence` : "Paste a job description to see what they may ask"}</h2>
          <ul aria-live="polite">{rows.map(row => <li key={row.skill} data-gap={!row.claim && !row.story}>
            <strong>{row.skill}</strong>
            <span>{row.claim ? <><FileText size={14} aria-hidden="true" />{row.claim.text}</> : row.story ? <><BookOpen size={14} aria-hidden="true" />{row.story.title}</> : <><TriangleAlert size={14} aria-hidden="true" />No evidence yet. <button type="button" className="ih-text-link" onClick={() => onView("stories")}>Add a story</button></>}</span>
            <q>{row.question}</q>
          </li>)}</ul>
        </section>
      </div>
    </>
  );
}
