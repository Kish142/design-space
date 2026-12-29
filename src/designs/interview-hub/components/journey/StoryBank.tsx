import { useState } from "react";
import { Check, Plus } from "lucide-react";
import type { Story } from "../../journey.types";

const parts = [["situation", "Situation", "What was happening?"], ["task", "Task", "What did you need to do?"], ["action", "Action", "What did you do yourself?"], ["result", "Result", "What changed?"]] as const;
const blank = { title: "", situation: "", task: "", action: "", result: "" };

export function StoryBank({ stories, questions, onAdd }: { stories: Story[]; questions: string[]; onAdd: (story: Story) => void }) {
  const [openId, setOpenId] = useState<string | undefined>(stories[0]?.id);
  const [draft, setDraft] = useState<typeof blank & { question: string }>();
  const open = stories.find(story => story.id === openId);
  const covered = questions.filter(question => stories.some(story => story.answers.includes(question))).length;
  const complete = draft && Object.values(draft).every(value => value.trim());

  function save() {
    if (!draft || !complete) return;
    const id = `story-${stories.length + 1}`;
    const { question, ...story } = draft;
    onAdd({ ...story, id, answers: [question] });
    setOpenId(id);
    setDraft(undefined);
  }

  return (
    <>
      <header className="ivj-pagehead">
        <div><h2>Your stories cover {covered} of {questions.length} common questions</h2><p>Write a true story once, then use it for many questions.</p></div>
        <button type="button" className="st-primary" onClick={() => setDraft({ ...blank, question: questions.find(question => !stories.some(story => story.answers.includes(question))) ?? questions[0] })}><Plus size={16} aria-hidden="true" /> Add a story</button>
      </header>
      <section className="st-card ivj-matrix" aria-label="Which story answers which question" data-design-id="ivj-matrix" data-design-name="Question coverage">
        <table>
          <thead><tr><th scope="col">Question</th>{stories.map(story => <th key={story.id} scope="col"><button type="button" aria-pressed={story.id === openId} onClick={() => { setOpenId(story.id); setDraft(undefined); }}>{story.title}</button></th>)}</tr></thead>
          <tbody>{questions.map(question => { const any = stories.some(story => story.answers.includes(question)); return <tr key={question} data-gap={!any}><th scope="row">{question}{!any && <em>No story yet</em>}</th>{stories.map(story => <td key={story.id}>{story.answers.includes(question) ? <i><Check size={14} strokeWidth={3} aria-label="Answers this" /></i> : <span aria-label="No">–</span>}</td>)}</tr>; })}</tbody>
        </table>
      </section>
      {draft ? (
        <form className="st-card ivj-story" onSubmit={event => { event.preventDefault(); save(); }} data-design-id="ivj-story-form" data-design-name="New story">
          <label>Title<input value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></label>
          <label>Answers this question<select value={draft.question} onChange={event => setDraft({ ...draft, question: event.target.value })}>{questions.map(question => <option key={question}>{question}</option>)}</select></label>
          {parts.map(([key, label, hint]) => <label key={key}>{label}<textarea rows={3} placeholder={hint} value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} /></label>)}
          <footer><button type="submit" className="st-primary" disabled={!complete}>Save story</button><button type="button" className="ih-text-link" onClick={() => setDraft(undefined)}>Cancel</button></footer>
        </form>
      ) : open && (
        <section className="st-card" aria-label={open.title} data-design-id="ivj-story" data-design-name="Story">
          <h2>{open.title}</h2>
          <dl className="ivj-star">{parts.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{open[key]}</dd></div>)}</dl>
        </section>
      )}
    </>
  );
}
