import { useState } from "react";
import { ArrowRight, Building2, ClipboardCheck, Search, UserRound } from "lucide-react";
import { companies, fieldOf, ownRole, roleFilters, roles } from "../../explore-data";
import type { ExplorePart, Pick } from "../../explore.types";
import type { Level } from "../../studio.types";
import { Character } from "../studio/Character";
import { Choice } from "../studio/StudioParts";
import { Assessments } from "./SkillTests";
import "./explore.css";

const parts: { id: ExplorePart; label: string; icon: typeof UserRound }[] = [{ id: "roles", label: "Roles", icon: UserRound }, { id: "companies", label: "Companies", icon: Building2 }, { id: "assessments", label: "Assessments", icon: ClipboardCheck }];
const stages: { id: Level; label: string }[] = [{ id: "easy", label: "First job" }, { id: "medium", label: "Some years" }, { id: "hard", label: "Senior" }];
const has = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());
const PAGE = 15;

/** Browse roles, companies and assessments as cards. A role and a company together make one interview. */
export function Explore({ part, onPart, pick, onPick, onTry }: { part: ExplorePart; onPart: (part: ExplorePart) => void; pick: Pick; onPick: (pick: Pick) => void; onTry: () => void }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const typed = query.trim();
  const matching = roles.filter(role => has(role.name, query) && (typed || roleFilters.find(item => item.id === filter)?.test(role)));
  const shownRoles = all || typed || filter !== "all" ? matching : matching.slice(0, PAGE);
  const shownCompanies = companies.filter(name => has(name, query));
  const known = (part === "roles" ? roles.map(role => role.name) : companies).some(name => name.toLowerCase() === typed.toLowerCase());
  const { role, company } = pick;
  const field = role && fieldOf(role);

  function open(next: ExplorePart) { onPart(next); setQuery(""); }
  function chooseRole(next: Pick["role"]) { onPick({ ...pick, role: next, level: next?.name.endsWith("Intern") ? "easy" : pick.level }); setQuery(""); }
  function chooseCompany(name: string) { onPick({ ...pick, company: name }); setQuery(""); }
  const takeTyped = () => part === "roles" ? chooseRole(ownRole(typed)) : chooseCompany(typed);
  // A typed role or company joins the cards, so your choice is always in view.
  const roleCards = role?.field === "own" && !typed ? [role, ...shownRoles] : shownRoles;
  const companyCards = company && !companies.includes(company) && !typed ? [company, ...shownCompanies] : shownCompanies;

  return (
    <div className="exp">
      <div className="exp-parts" role="group" aria-label="Explore">
        {parts.map(item => <button key={item.id} type="button" aria-pressed={part === item.id} onClick={() => open(item.id)}><item.icon size={17} aria-hidden="true" />{item.label}</button>)}
      </div>

      {part === "assessments" ? <Assessments /> : (
        <section className="exp-panel" aria-labelledby="exp-title" data-design-id={`exp-${part}`} data-design-name={part === "roles" ? "Roles" : "Companies"}>
          <header className="exp-head">
            <h2 id="exp-title">{part === "roles" ? <><UserRound size={30} aria-hidden="true" />Roles</> : <><Building2 size={30} aria-hidden="true" />Companies</>}</h2>
            <form onSubmit={event => { event.preventDefault(); if (typed && !known) takeTyped(); }}>
              <Search size={17} aria-hidden="true" />
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label={part === "roles" ? "Search or type any job title" : "Search or type any company"} placeholder={part === "roles" ? "Search or type any job title" : "Search or type any company"} maxLength={48} />
            </form>
          </header>
          {part === "roles" && <div className="exp-filters" role="group" aria-label="Filter roles">{roleFilters.map(item => <button key={item.id} type="button" aria-pressed={!typed && filter === item.id} onClick={() => { setFilter(item.id); setQuery(""); }}>{item.label}</button>)}</div>}

          <ul className="exp-grid" data-part={part}>
            {part === "roles" ? roleCards.map(item => <li key={item.name}><button type="button" aria-pressed={item.name === role?.name} onClick={() => chooseRole(item)}>{item.name}</button></li>)
              : companyCards.map(name => <li key={name}><button type="button" aria-pressed={name === company} onClick={() => chooseCompany(name === company ? "" : name)}>{name}</button></li>)}
            {typed && !known && <li><button type="button" className="exp-own" onClick={takeTyped}>{part === "roles" ? `Practise for “${typed}”` : `Use “${typed}”`}</button></li>}
          </ul>
          {part === "roles" && shownRoles.length < matching.length && <button type="button" className="exp-more" onClick={() => setAll(true)}>Load more roles</button>}
          {part === "companies" && <p className="exp-note">ResKit isn't linked to these companies. We write our own questions, and don't claim to know theirs.</p>}
        </section>
      )}

      {part !== "assessments" && (role || company) && (
        <aside className="exp-bar" aria-label="Your interview" data-design-id="exp-bar" data-design-name="Chosen interview">
          {role && field ? <>
            <span className="exp-host"><Character key={field.look} look={field.look} action="listening" bare /></span>
            <p><strong>{role.name}{company && ` at ${company}`}</strong><span>{field.host} might ask: “{role.question}”</span></p>
            <Choice label="Your experience" value={pick.level} onChange={level => onPick({ ...pick, level })} options={stages} />
            {!company && <button type="button" className="st-secondary" onClick={() => open("companies")}>Add a company</button>}
            <button type="button" className="st-primary" onClick={onTry}>Set up this interview <ArrowRight size={16} aria-hidden="true" /></button>
          </> : <>
            <p><strong>{company}</strong><span>Now choose the role you want there.</span></p>
            <button type="button" className="st-primary" onClick={() => open("roles")}>Choose a role <ArrowRight size={16} aria-hidden="true" /></button>
          </>}
        </aside>
      )}
    </div>
  );
}
