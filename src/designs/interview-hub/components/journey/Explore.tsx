import { createElement, useState } from "react";
import { ArrowRight, Briefcase, Building2, Check, ChartNoAxesColumn, ClipboardCheck, Code, ConciergeBell, GraduationCap, HardHat, HeartPulse, Megaphone, Search, Sparkles, UserRound, UsersRound } from "lucide-react";
import { companies, fieldOf, industries, monogram, ownRole, roleFilters, roles } from "../../explore-data";
import type { ExplorePart, Pick } from "../../explore.types";
import type { Level } from "../../studio.types";
import { Choice } from "../studio/StudioParts";
import { Assessments } from "./SkillTests";
import "./explore.css";

const parts: { id: ExplorePart; label: string; icon: typeof UserRound }[] = [{ id: "roles", label: "Roles", icon: UserRound }, { id: "companies", label: "Companies", icon: Building2 }, { id: "assessments", label: "Skill tests", icon: ClipboardCheck }];
const stages: { id: Level; label: string }[] = [{ id: "easy", label: "First job" }, { id: "medium", label: "Some years" }, { id: "hard", label: "Senior" }];
const has = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());
const PAGE = 12;
const fieldIcons: Record<string, typeof UserRound> = { tech: Code, data: ChartNoAxesColumn, business: UsersRound, sales: Megaphone, care: HeartPulse, service: ConciergeBell, teach: GraduationCap, trade: HardHat, own: Sparkles };
const ownIndustry = { id: "own", label: "Your own company", tone: "forest" as const };

/** Browse roles, companies and assessments as cards. A role and a company together make one interview. */
export function Explore({ part, onPart, pick, onPick, onTry }: { part: ExplorePart; onPart: (part: ExplorePart) => void; pick: Pick; onPick: (pick: Pick) => void; onTry: () => void }) {
  const [filter, setFilter] = useState("all");
  const [industry, setIndustry] = useState("all");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const typed = query.trim();
  const matching = roles.filter(role => has(role.name, query) && (typed || roleFilters.find(item => item.id === filter)?.test(role)));
  const shownRoles = all || typed || filter !== "all" ? matching : matching.slice(0, PAGE);
  const shownCompanies = companies.filter(item => has(item.name, query) && (typed || industry === "all" || item.industry.id === industry));
  const known = (part === "roles" ? roles.map(role => role.name) : companies.map(item => item.name)).some(name => name.toLowerCase() === typed.toLowerCase());
  const { role, company } = pick;
  const field = role && fieldOf(role);

  function open(next: ExplorePart) { onPart(next); setQuery(""); }
  function chooseRole(next: Pick["role"]) { onPick({ ...pick, role: next, level: next?.name.endsWith("Intern") ? "easy" : pick.level }); setQuery(""); }
  function chooseCompany(name: string) { onPick({ ...pick, company: name }); setQuery(""); }
  const takeTyped = () => part === "roles" ? chooseRole(ownRole(typed)) : chooseCompany(typed);
  // A typed role or company joins the cards, so your choice is always in view.
  const roleCards = role?.field === "own" && !typed ? [role, ...shownRoles] : shownRoles;
  const companyCards = company && !companies.some(item => item.name === company) && !typed ? [{ name: company, industry: ownIndustry }, ...shownCompanies] : shownCompanies;

  return (
    <div className="exp">
      <div className="exp-parts" role="group" aria-label="Explore">
        {parts.map(item => <button key={item.id} type="button" aria-pressed={part === item.id} onClick={() => open(item.id)}><item.icon size={17} aria-hidden="true" />{item.label}</button>)}
      </div>

      {part === "assessments" ? <Assessments /> : (
        <section aria-labelledby="exp-title" data-design-id={`exp-${part}`} data-design-name={part === "roles" ? "Roles" : "Companies"}>
          <header className="exp-head">
            <h2 id="exp-title">{part === "roles" ? "Which job are you preparing for?" : "Where is the interview?"}</h2>
            <form onSubmit={event => { event.preventDefault(); if (typed && !known) takeTyped(); }}>
              <Search size={17} aria-hidden="true" />
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label={part === "roles" ? "Search or type any job title" : "Search or type any company"} placeholder={part === "roles" ? "Search or type any job title" : "Search or type any company"} maxLength={48} />
            </form>
          </header>
          <div className="exp-filters" role="group" aria-label={part === "roles" ? "Filter roles" : "Filter companies"}>
            {part === "roles" ? roleFilters.map(item => { const Icon = fieldIcons[item.id]; return <button key={item.id} type="button" data-tone={item.tone} aria-pressed={!typed && filter === item.id} onClick={() => { setFilter(item.id); setQuery(""); }}>{Icon && <Icon size={16} aria-hidden="true" />}{item.label}</button>; })
              : [{ id: "all", label: "All", tone: undefined }, ...industries].map(item => <button key={item.id} type="button" data-tone={item.tone} aria-pressed={!typed && industry === item.id} onClick={() => { setIndustry(item.id); setQuery(""); }}>{item.label}</button>)}
          </div>
          {typed && !known && <button type="button" className="exp-own" onClick={takeTyped}>{part === "roles" ? `Practise for “${typed}”` : `Use “${typed}”`}<ArrowRight size={16} aria-hidden="true" /></button>}

          {part === "roles" ? <ul className="exp-roles">{roleCards.map(item => {
            const area = fieldOf(item); const Icon = fieldIcons[area.id] ?? Briefcase; const on = item.name === role?.name;
            return <li key={item.name}><button type="button" data-tone={area.tone} aria-pressed={on} onClick={() => chooseRole(item)}><i aria-hidden="true">{on ? <Check size={21} strokeWidth={3} /> : <Icon size={21} />}</i><strong>{item.name}</strong><span>{item.tests.join(", ")}</span></button></li>;
          })}</ul> : <ul className="exp-firms">{companyCards.map(item => {
            const on = item.name === company;
            return <li key={item.name}><button type="button" data-tone={item.industry.tone} aria-pressed={on} onClick={() => chooseCompany(on ? "" : item.name)}><i aria-hidden="true">{on ? <Check size={18} strokeWidth={3} /> : monogram(item.name)}</i><span><strong>{item.name}</strong>{item.industry.label}</span></button></li>;
          })}</ul>}
          {part === "roles" && shownRoles.length < matching.length && <button type="button" className="st-secondary exp-more" onClick={() => setAll(true)}>Show {matching.length - shownRoles.length} more roles</button>}
          {part === "companies" && <p className="exp-note">ResKit isn't linked to these companies. We write our own questions, and don't claim to know theirs.</p>}
        </section>
      )}

      {part !== "assessments" && (role || company) && (
        <aside className="exp-bar" aria-label="Your interview" data-design-id="exp-bar" data-design-name="Chosen interview">
          {role && field ? <>
            <span className="exp-mark" data-tone={field.tone} aria-hidden="true">{createElement(fieldIcons[field.id] ?? Briefcase, { size: 24 })}</span>
            <p><strong>{role.name}{company && ` at ${company}`}</strong><span>You might hear: “{role.question}”</span></p>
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
