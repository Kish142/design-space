import { useState } from "react";
import { ArrowRight, Building2, Check, Search } from "lucide-react";
import { fieldOf, industries, monogram, ownRole, roleFields, roles, toneOfCompany } from "../../explore-data";
import type { Pick } from "../../explore.types";
import type { Level } from "../../studio.types";
import { Character } from "../studio/Character";
import { Choice } from "../studio/StudioParts";
import { SkillTests } from "./SkillTests";
import "./explore.css";

type Slot = "role" | "company";
const stages: { id: Level; label: string }[] = [{ id: "easy", label: "First job" }, { id: "medium", label: "Some years" }, { id: "hard", label: "Senior" }];
const has = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());

/** Choose any role and any company in one sentence, then practise that interview. */
export function Explore({ pick, onPick, onTry }: { pick: Pick; onPick: (pick: Pick) => void; onTry: () => void }) {
  const [slot, setSlot] = useState<Slot>("role");
  const [query, setQuery] = useState("");
  const field = fieldOf(pick.role);
  const typed = query.trim();
  const roleRows = roleFields.map(item => ({ ...item, items: roles.filter(role => role.field === item.id && (has(role.name, query) || has(item.label, query))) })).filter(item => item.items.length);
  const companyRows = industries.map(item => ({ ...item, items: item.companies.filter(name => has(name, query) || has(item.label, query)) })).filter(item => item.items.length);
  const known = (slot === "role" ? roles.map(role => role.name) : industries.flatMap(item => item.companies)).some(name => name.toLowerCase() === typed.toLowerCase());

  function open(next: Slot) { setSlot(next); setQuery(""); }
  function chooseRole(role: Pick["role"]) { onPick({ ...pick, role }); setQuery(""); }
  function chooseCompany(company: string) { onPick({ ...pick, company }); setQuery(""); }
  const takeTyped = () => slot === "role" ? chooseRole(ownRole(typed)) : chooseCompany(typed);

  return (
    <div className="exp">
      <section className="exp-pick" aria-labelledby="exp-title">
        <h2 id="exp-title" className="exp-sentence" data-design-id="exp-sentence" data-design-name="Role and company sentence">
          I have an interview for{" "}
          <button type="button" data-tone="violet" aria-pressed={slot === "role"} aria-label={`Role: ${pick.role.name}. Change role`} onClick={() => open("role")}>{pick.role.name}</button>{" "}
          at{" "}
          <button type="button" data-tone="teal" aria-pressed={slot === "company"} aria-label={`Company: ${pick.company || "any company"}. Change company`} onClick={() => open("company")}>{pick.company || "any company"}</button>
        </h2>

        <div className="exp-main">
          <div className="exp-list" data-design-id="exp-list" data-design-name="Roles and companies">
            <form className="exp-search" onSubmit={event => { event.preventDefault(); if (typed) takeTyped(); }}>
              <Search size={18} aria-hidden="true" />
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label={slot === "role" ? "Search or type any job title" : "Search or type any company"} placeholder={slot === "role" ? "Search, or type any job title" : "Search, or type any company"} maxLength={48} />
            </form>
            {typed && !known && <button type="button" className="exp-own" onClick={takeTyped}>{slot === "role" ? `Practise for “${typed}”` : `Use “${typed}”`}<ArrowRight size={16} aria-hidden="true" /></button>}

            <dl className="exp-rows">
              {slot === "company" && !typed && <div data-tone="teal"><dt>Not sure yet</dt><dd><button type="button" aria-pressed={!pick.company} onClick={() => chooseCompany("")}><i aria-hidden="true"><Building2 size={14} /></i>Any company{!pick.company && <Check size={15} strokeWidth={3} aria-hidden="true" />}</button></dd></div>}
              {slot === "role" ? roleRows.map(row => <div key={row.id} data-tone={row.tone}><dt>{row.label}</dt><dd>{row.items.map(role => { const on = role.name === pick.role.name; return <button key={role.name} type="button" aria-pressed={on} onClick={() => chooseRole(role)}>{role.name}{on && <Check size={15} strokeWidth={3} aria-hidden="true" />}</button>; })}</dd></div>)
                : companyRows.map(row => <div key={row.id} data-tone={row.tone}><dt>{row.label}</dt><dd>{row.items.map(name => { const on = name === pick.company; return <button key={name} type="button" aria-pressed={on} onClick={() => chooseCompany(name)}><i aria-hidden="true">{monogram(name)}</i>{name}{on && <Check size={15} strokeWidth={3} aria-hidden="true" />}</button>; })}</dd></div>)}
            </dl>
            {slot === "company" && <p className="exp-note">ResKit isn't linked to these companies. We write our own questions, and don't claim to know theirs.</p>}
          </div>

          <aside className="exp-card" data-tone={field.tone} aria-labelledby="exp-card-title" data-design-id="exp-card" data-design-name="Interview preview">
            <div className="exp-host"><Character key={field.look} look={field.look} action="listening" bare /><p><span>{field.host} might ask</span>“{pick.role.question}”</p></div>
            <div className="exp-about">
              <h3 id="exp-card-title">{pick.role.name}</h3>
              <p className="exp-at">{pick.company && <i data-tone={toneOfCompany(pick.company)} aria-hidden="true">{monogram(pick.company)}</i>}{pick.company || "Any company"}</p>
              <h4>What this job needs</h4>
              <ul>{pick.role.tests.map(test => <li key={test}><Check size={15} strokeWidth={3} aria-hidden="true" />{test}</li>)}</ul>
              <Choice label="Your experience" value={pick.level} onChange={level => onPick({ ...pick, level })} options={stages} />
              <button type="button" className="st-primary" onClick={onTry}>Set up this interview <ArrowRight size={16} aria-hidden="true" /></button>
            </div>
          </aside>
        </div>
      </section>
      <SkillTests />
    </div>
  );
}
