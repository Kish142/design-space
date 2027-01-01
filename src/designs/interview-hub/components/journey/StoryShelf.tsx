import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Mic, Pencil, Plus, X } from "lucide-react";
import type { Story } from "../../journey.types";
import { SayIt } from "./SayIt";
import "./explore.css";
import "./journey-pages.css";

type PartKey = "situation" | "task" | "action" | "result" | "title";
type Draft = Pick<Story, PartKey>;
const parts: { key: PartKey; label: string; ask: string; tip: string }[] = [
  { key: "situation", label: "Situation", ask: "What was happening?", tip: "One or two lines are enough." },
  { key: "task", label: "Task", ask: "What did you need to do?", tip: "Say your own part of the work." },
  { key: "action", label: "Action", ask: "What did you do?", tip: "Say “I”, not “we”." },
  { key: "result", label: "Result", ask: "What changed?", tip: "Add a true number if you have one." },
];
const naming = { key: "title" as const, label: "Name", ask: "What will you call this story?", tip: "A short name helps you remember it." };
const steps = [...parts, naming];
const blank: Draft = { title: "", situation: "", task: "", action: "", result: "" };

/** Writes a story one question at a time. */
function Writer({ start, onSave, onCancel }: { start: Draft; onSave: (draft: Draft) => void; onCancel?: () => void }) {
  const [draft, setDraft] = useState(start);
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const last = index === steps.length - 1;
  const next = () => { if (!draft[step.key].trim()) return; if (last) onSave(draft); else setIndex(index + 1); };
  return (
    <form className="stb-write" onSubmit={event => { event.preventDefault(); next(); }}>
      <ol aria-label="Parts of the story">{steps.map((item, place) => <li key={item.key} data-on={place <= index}><button type="button" disabled={place > index && !draft[steps[place - 1].key].trim()} aria-current={place === index ? "step" : undefined} onClick={() => setIndex(place)}><i aria-hidden="true" />{item.label}</button></li>)}</ol>
      <label htmlFor="stb-part">{step.ask}</label>
      {last ? <input key="title" id="stb-part" autoFocus value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /> : <textarea key={step.key} id="stb-part" autoFocus={index > 0} rows={5} value={draft[step.key]} onChange={event => setDraft({ ...draft, [step.key]: event.target.value })} />}
      <p>{step.tip}</p>
      <footer>
        {index > 0 && <button type="button" className="st-secondary" onClick={() => setIndex(index - 1)}><ArrowLeft size={15} aria-hidden="true" /> Back</button>}
        {onCancel && <button type="button" className="st-secondary" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="st-primary" disabled={!draft[step.key].trim()}>{last ? "Save story" : <>Next <ArrowRight size={15} aria-hidden="true" /></>}</button>
      </footer>
    </form>
  );
}

/** Questions on the left, your true story for each one on the right. One story can answer many questions. */
export function StoryShelf({ stories, questions, onSave, onAsk }: { stories: Story[]; questions: string[]; /** Adds a story, or replaces the one with the same id. */ onSave: (story: Story) => void; onAsk: (question: string) => void }) {
  const storyFor = (question: string) => stories.find(story => story.answers.includes(question));
  const [question, setQuestion] = useState(questions[0]);
  const [mode, setMode] = useState<"read" | "edit" | "say">("read");
  const [own, setOwn] = useState("");
  const story = storyFor(question);
  const covered = questions.filter(storyFor).length;
  const pick = (next: string) => { setQuestion(next); setMode("read"); };

  function save(draft: Draft) {
    let number = stories.length + 1;
    while (stories.some(item => item.id === `story-${number}`)) number += 1;
    onSave(story ? { ...story, ...draft } : { ...draft, id: `story-${number}`, answers: [question] });
    setMode("read");
  }
  function ask() {
    const text = own.trim();
    if (!text) return;
    if (!questions.includes(text)) onAsk(text);
    setOwn("");
    pick(text);
  }

  return (
    <div className="exp stb">
      <header className="stb-head"><h2>{covered === questions.length ? "You have a story for every question" : `${covered} of ${questions.length} questions have a story`}</h2><p>One true story can answer many questions.</p></header>
      <div className="stb-main">
        <nav aria-label="Common questions" data-design-id="stb-questions" data-design-name="Questions">
          <ul>{questions.map(item => { const found = storyFor(item); return <li key={item}><button type="button" data-gap={!found} aria-pressed={item === question} onClick={() => pick(item)}><i aria-hidden="true">{found ? <Check size={18} strokeWidth={3} /> : <Plus size={18} />}</i><span><strong>{item}</strong>{found?.title ?? "No story yet"}</span></button></li>; })}</ul>
          <form onSubmit={event => { event.preventDefault(); ask(); }}><input aria-label="Add your own question" placeholder="Add your own question" value={own} onChange={event => setOwn(event.target.value)} /><button type="submit" aria-label="Add question" disabled={!own.trim()}><Plus size={17} aria-hidden="true" /></button></form>
        </nav>

        <section className="stb-card" aria-labelledby="stb-question" key={question} data-design-id="stb-story" data-design-name="Story">
          <header><p>They ask</p><h3 id="stb-question">{question}</h3></header>
          <div className="stb-body">
            {story && mode === "say" ? <div className="stb-say"><SayIt questions={[question]} /><button type="button" className="stb-link" onClick={() => setMode("read")}>Read the story again</button></div>
              : story && mode === "edit" ? <Writer start={story} onSave={save} onCancel={() => setMode("read")} />
              : story ? <>
                <h4>{story.title}</h4>
                <ol className="stb-star">{parts.map(part => <li key={part.key}><span>{part.label}</span><p>{story[part.key]}</p></li>)}</ol>
                {story.answers.length > 1 && <p className="stb-also">Also answers: {story.answers.filter(item => item !== question).join("; ")}</p>}
                <footer><button type="button" className="st-primary" onClick={() => setMode("say")}><Mic size={16} aria-hidden="true" /> Tell it in 60 seconds</button><button type="button" className="st-secondary" onClick={() => setMode("edit")}><Pencil size={15} aria-hidden="true" /> Edit</button><button type="button" className="stb-link" onClick={() => onSave({ ...story, answers: story.answers.filter(item => item !== question) })}><X size={15} aria-hidden="true" /> Use another story</button></footer>
              </> : <>
                {stories.length > 0 && <div className="stb-reuse"><h4>Use a story you have</h4><ul>{stories.map(item => <li key={item.id}><button type="button" onClick={() => onSave({ ...item, answers: [...item.answers, question] })}><Plus size={15} aria-hidden="true" /> {item.title}</button></li>)}</ul></div>}
                <h4>{stories.length > 0 ? "Or write a new one" : "Write your story"}</h4>
                <Writer start={blank} onSave={save} />
              </>}
          </div>
        </section>
      </div>
    </div>
  );
}
