import { useId, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  ChartColumn,
  Check,
  CodeXml,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import {
  ApplicationSkillPanel,
  SaveSkillDialog,
  applicationSkillRequirements,
} from "../../skill-workflow/SkillWorkflow";
import { skillKey } from "../../skill-workflow/skill-store";
import { useSavedSkills } from "../../onboarding/pages/professional-background/skills/skill-store";
import type { JobApplication } from "../application.types";

function Gauge({ value }: { value: number | null }) {
  const id = useId(),
    angle = Math.PI * (1 + (value ?? 0) / 100);
  const arc = "M15 100 A85 85 0 0 1 185 100";
  return (
    <div className="ji-gauge">
      <svg
        viewBox="0 0 200 124"
        role="img"
        aria-label={value === null ? "Match unavailable" : value + "% match"}
      >
        <defs>
          <linearGradient id={id}>
            <stop stopColor="#e5a38a" />
            <stop offset=".42" stopColor="#e4c87e" />
            <stop offset=".72" stopColor="#a0c184" />
            <stop offset="1" stopColor="#287954" />
          </linearGradient>
        </defs>
        <g fill="none" strokeWidth={13} strokeLinecap="round">
          <path d={arc} stroke="#e9eeec" />
          {!!value && (
            <path
              d={arc}
              stroke={"url(#" + id + ")"}
              pathLength={100}
              strokeDasharray={value + " 100"}
            />
          )}
        </g>
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            d="M27 100h6"
            transform={"rotate(" + 18 * i + " 100 100)"}
            stroke="#b0c1ba"
            strokeWidth="1.5"
          />
        ))}
        {value !== null && (
          <circle
            cx={100 + 85 * Math.cos(angle)}
            cy={100 + 85 * Math.sin(angle)}
            r={6}
            fill="white"
            stroke="#287954"
            strokeWidth={3}
          />
        )}
        <text
          x="100"
          y="99"
          fontSize="37"
          fontWeight="700"
          textAnchor="middle"
          fill="#237653"
        >
          {value ?? "—"}
          <tspan fontSize="23">{value !== null ? "%" : ""}</tspan>
        </text>
        <g fontSize="12" fill="#64776c" textAnchor="middle">
          <text x="15" y="120">
            0
          </text>
          <text x="185" y="120">
            100
          </text>
        </g>
      </svg>
      Overall profile match
      <b>
        {value === null
          ? "Pending analysis"
          : value >= 80
            ? "Strong match"
            : "Partial match"}
      </b>
    </div>
  );
}

export function MatchInsights({
  job,
  notify,
  prepare,
}: {
  job: JobApplication;
  notify: (text: string) => void;
  prepare: () => void;
}) {
  const [params] = useSearchParams();
  const [selected, select] = useState("");
  const saved = useSavedSkills();
  const captured = applicationSkillRequirements(job.id);
  const demo = job.id.startsWith("sample-") && !captured;
  const requirements =
    captured?.skills ??
    (demo
      ? [
          "React",
          "TypeScript",
          "CSS",
          "JavaScript",
          "HTML",
          "Git",
          "GraphQL",
          "Jest",
        ]
      : []);
  const known = new Set(
    saved.flatMap((c) => c.skills.map((s) => skillKey(s.name))),
  );
  const gaps = requirements.filter(
    (s, i) => !(demo && i < 6) && !known.has(skillKey(s)),
  );
  const matched = requirements.length - gaps.length;
  const skills = requirements.length
    ? Math.round((matched * 100) / requirements.length)
    : null;
  // Only fixture applications have illustrative non-skill scores.
  const score = demo ? Math.floor(((skills ?? 0) + 90 + 85 + 80) / 4) : null;
  const metrics = [
    {
      Icon: CodeXml,
      label: "Skills match",
      value: skills,
      hint:
        skills === null
          ? "Add requirements"
          : matched + " of " + requirements.length + " skills matched",
      color: "#469477",
    },
    {
      Icon: BriefcaseBusiness,
      label: "Experience",
      value: demo ? 90 : null,
      hint: demo ? "Within required range" : "Check years required",
      color: "#769aba",
    },
    {
      Icon: UserRound,
      label: "Role alignment",
      value: demo ? 85 : null,
      hint: demo ? "Relevant job role" : "Review responsibilities",
      color: "#9986bf",
    },
    {
      Icon: SlidersHorizontal,
      label: "Career preferences",
      value: demo ? 80 : null,
      hint: demo ? "Location and work mode" : "Check location and work mode",
      color: "#b89b61",
    },
  ];
  const url = (view: string) => {
    const next = new URLSearchParams(params);
    next.set("variant", params.get("variant")==="j"?"j":"i");
    next.set("view", view);
    return "?" + next;
  };
  const detailed = params.get("view") === "analysis",
    preparing = params.get("view") === "prepare" || detailed;
  return (
    <>
      <section className="ji-card ji-match">
        <header>
          <h2>
            <i>
              <ChartColumn />
            </i>
            Profile match & insights
          </h2>
          {!detailed && (
            <Link to={url("analysis")}>
              Full analysis <ArrowRight />
            </Link>
          )}
        </header>
        <div className="ji-scores">
          <Gauge value={score} />
          <div className="ji-metrics">
            {metrics.map(({ Icon, label, value, hint, color }) => (
              <div key={label}>
                <div className="ji-line">
                  <Icon style={{ color, backgroundColor: color + "19" }} />
                  {label}
                  <strong>{value === null ? "—" : value + "%"}</strong>
                </div>
                <div className="ji-bar">
                  <div
                    style={{ width: (value ?? 0) + "%", background: color }}
                  />
                </div>
                <small>{hint}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="ji-gaps">
          <b>Missing skills</b>
          {gaps.length ? (
            gaps.map((s) => (
              <button key={s} onClick={() => select(s)}>
                {s} +
              </button>
            ))
          ) : (
            <span>
              {requirements.length
                ? "All required skills matched"
                : "No requirements recorded"}
            </span>
          )}
          {demo && <small>Sample scores</small>}
        </div>
      </section>
      <section className="ji-card ji-prep">
        <header>
          <h2>
            <i>
              <Sparkles />
            </i>
            Prepare with ResKit
          </h2>
          <Sparkles className="ji-star" />
        </header>
        <h3>Get ready for your interview</h3>
        <p>
          Practice for this role at {job.company} using your profile and the job
          requirements.
        </p>
        {[
          "Role-specific interview questions",
          "Skill-gap practice",
          "Personalized preparation plan",
        ].map((s) => (
          <div className="ji-line" key={s}>
            <Check />
            {s}
          </div>
        ))}
        {preparing ? (
          <button className="ji-cta" onClick={prepare}>
            <Sparkles />
            Open preparation checklist <ArrowRight />
          </button>
        ) : (
          <Link className="ji-cta" to={url("prepare")}>
            <Sparkles />
            Prepare with ResKit <ArrowRight />
          </Link>
        )}
      </section>
      {preparing && (
        <section className="ji-card ji-analysis">
          <header>
            <h2>
              <i>
                <ChartColumn />
              </i>
              {detailed ? "Full analysis" : "Interview preparation"}
            </h2>
            <Link
              to={
                "/designs/ask-ai/overview?variant=b&job=" +
                encodeURIComponent(job.id)
              }
            >
              Ask AI <ArrowRight />
            </Link>
          </header>
          <h3>
            {job.title} · {job.company}
          </h3>
          <p>{job.description || "No description saved."}</p>
          {requirements.length > 0 && (
            <>
              <h3>Matched skills</h3>
              <p>
                {requirements.filter((s) => !gaps.includes(s)).join(" · ") ||
                  "No confirmed matches yet"}
              </p>
            </>
          )}
          <h3>Practice priorities</h3>
          <p>
            {gaps.length
              ? "Start with " +
                gaps.join(" and ") +
                ". Prepare an example for each skill and explain how you would use it in this role."
              : "Prepare a project walkthrough and explain the technical decisions you made."}
          </p>
          <p>
            {[
              job.location,
              job.workMode,
              job.employment,
              job.experience,
              job.salary,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {!demo && <ApplicationSkillPanel application={job} />}
        </section>
      )}
      {selected && (
        <SaveSkillDialog
          skill={selected}
          options={gaps}
          source={{
            id: captured?.id ?? job.id,
            title: job.title,
            company: job.company,
            kind: "job",
            demo: demo || captured?.demo,
          }}
          profileId={job.resumeProfileId || undefined}
          onClose={() => select("")}
          onSaved={(msg) => {
            select("");
            notify(msg);
          }}
        />
      )}
    </>
  );
}
