import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, CircleCheck, Crosshair, Gauge, ListChecks, Target, TrendingUp } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { InfoNote } from "../../../design-system/components/InfoNote";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { HubHeader, HubNav, ReadinessRing } from "../components/HubParts";
import { prepJobs, scoreTone } from "../prep-data";
import { difficultyLabels, hubPath, skillStats, weeklyScores } from "../practice-data";
import "./interview-hub.css";
import "./practice.css";

function TrendChart() {
  const w = 640, h = 240, l = 44, r = 20, t = 20, b = 34;
  const x = (i: number) => l + (i * (w - l - r)) / (weeklyScores.length - 1);
  const y = (v: number) => t + ((100 - v) / 100) * (h - t - b);
  const line = weeklyScores.map((d, i) => `${x(i)},${y(d.score)}`).join(" ");
  const area = `${x(0)},${y(0)} ${line} ${x(weeklyScores.length - 1)},${y(0)}`;
  const last = weeklyScores[weeklyScores.length - 1];
  return <svg className="an-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Average score by week, rising from ${weeklyScores[0].score}% to ${last.score}%`}>
    <defs><linearGradient id="an-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--primary-200)" stopOpacity=".45" /><stop offset="100%" stopColor="var(--primary-200)" stopOpacity="0" /></linearGradient></defs>
    {[0, 25, 50, 75, 100].map(v => <g key={v}><line x1={l} x2={w - r} y1={y(v)} y2={y(v)} className="an-grid" /><text x={l - 10} y={y(v) + 4} textAnchor="end" className="an-axis">{v}%</text></g>)}
    <polygon points={area} fill="url(#an-fill)" />
    <polyline points={line} className="an-line" />
    {weeklyScores.map((d, i) => <g key={d.week}><circle cx={x(i)} cy={y(d.score)} r={i === weeklyScores.length - 1 ? 6 : 3.5} className={i === weeklyScores.length - 1 ? "an-dot-last" : "an-dot"} /><text x={x(i)} y={h - 10} textAnchor="middle" className="an-axis">{d.week.replace("Week ", "W")}</text></g>)}
    <text x={x(weeklyScores.length - 1)} y={y(last.score) - 14} textAnchor="middle" className="an-label">{last.score}%</text>
  </svg>;
}

function DifficultyBars() {
  const max = Math.max(...weeklyScores.map(d => d.easy + d.medium + d.hard));
  return <div className="an-diff" role="img" aria-label="Questions answered each week by difficulty. Hard questions grew from 0 to 9.">
    {weeklyScores.map(d => { const total = d.easy + d.medium + d.hard; return <div className="an-diff-col" key={d.week}>
      <div className="an-diff-stack" style={{ height: (total / max) * 100 + "%" }}>
        <i data-level="hard" style={{ flex: d.hard }} /><i data-level="medium" style={{ flex: d.medium }} /><i data-level="easy" style={{ flex: d.easy }} />
      </div>
      <span>{d.week.replace("Week ", "W")}</span>
    </div>; })}
  </div>;
}

export function AnalyticsPage() {
  const [range, setRange] = useState("6w");
  const strong = skillStats.filter(s => s.score >= 75), weak = skillStats.filter(s => s.score < 70);
  return <ApplicationLayout activeItem="interview-hub">
    <div className="ih-page" data-design-id="ih-analytics" data-design-name="Analytics">
      <HubHeader />
      <div className="an-toolbar">
        <HubNav active="analytics" />
        <div className="ps-segment an-range" role="radiogroup" aria-label="Date range">
          {[["4w", "4 weeks"], ["6w", "6 weeks"], ["all", "All time"]].map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={range === id} onClick={() => setRange(id)}>{label}</button>)}
        </div>
      </div>

      <div className="ih-stats">
        {[
          { label: "Overall score", value: "76%", note: "+14 pts since week 1", Icon: Gauge, tone: "green" },
          { label: "Assessments", value: "24", note: "8 this month", Icon: ListChecks, tone: "blue" },
          { label: "Questions solved", value: "186", note: "42 written, 144 MCQ", Icon: CircleCheck, tone: "violet" },
          { label: "Accuracy", value: "81%", note: "MCQ answers", Icon: Crosshair, tone: "rose" },
        ].map(({ label, value, note, Icon, tone }) => <div className="ih-stat" key={label} data-tone={tone}><span className="ih-stat-icon"><Icon size={17} /></span><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>)}
      </div>

      <div className="ih-grid">
        <section className="ih-card" aria-labelledby="an-trend">
          <header className="ih-card-head"><div><h2 id="an-trend">Performance over time</h2><p>Average assessment score each week.</p></div><span className="ih-trend" data-dir="up"><TrendingUp size={14} /> +14 pts</span></header>
          <TrendChart />
        </section>
        <section className="ih-card" aria-labelledby="an-ready">
          <header className="ih-card-head"><div><h2 id="an-ready">Readiness by job</h2><p>From your practice for each job.</p></div></header>
          <ul className="an-ready">
            {prepJobs.map(j => <li key={j.id}>
              <ReadinessRing value={j.readiness} size={64} label="" tone="light" />
              <div><strong>{j.title}</strong><small>{j.company} · {j.stage}</small></div>
              <Link to={hubPath("overview")} className="ih-text-link" aria-label={`Open ${j.company} preparation`}><ArrowRight size={16} /></Link>
            </li>)}
          </ul>
        </section>
      </div>

      <div className="ih-grid">
        <section className="ih-card" aria-labelledby="an-skills">
          <header className="ih-card-head"><div><h2 id="an-skills">Skill proficiency</h2><p>Score, current difficulty level and accuracy for each skill.</p></div></header>
          <div className="hs-table-wrap"><table className="hs-table an-skill-table">
            <thead><tr><th scope="col">Skill</th><th scope="col">Score</th><th scope="col">30 days</th><th scope="col">Level</th><th scope="col">Answered</th><th scope="col">Accuracy</th></tr></thead>
            <tbody>{skillStats.map(s => <tr key={s.name}>
              <td><strong>{s.name}</strong></td>
              <td><div className="hs-score"><div className="ih-bar" data-tone={scoreTone(s.score)} aria-hidden="true"><i style={{ width: s.score + "%" }} /></div><span className="an-num">{s.score}%</span></div></td>
              <td><span className="ih-trend" data-dir={s.change > 0 ? "up" : s.change < 0 ? "down" : "flat"}>{s.change > 0 ? "+" : ""}{s.change}</span></td>
              <td><span className="as-tag" data-level={s.level}>{difficultyLabels[s.level]}</span></td>
              <td className="an-num">{s.answered}</td>
              <td className="an-num">{s.accuracy}%</td>
            </tr>)}</tbody>
          </table></div>
        </section>
        <div className="ih-side">
          <section className="ih-card" aria-labelledby="an-diff">
            <header className="ih-card-head"><div><h2 id="an-diff">Difficulty progression</h2><p>You're taking on harder questions each week.</p></div></header>
            <DifficultyBars />
            <ul className="an-legend"><li data-level="easy">Easy</li><li data-level="medium">Medium</li><li data-level="hard">Hard</li></ul>
          </section>
          <section className="ih-card an-sw" aria-label="Strengths and areas to improve">
            <div><h3><CircleCheck size={16} /> Strong skills</h3><ul className="ps-chips">{strong.map(s => <li key={s.name} className="an-chip" data-tone="good">{s.name}</li>)}</ul></div>
            <div><h3><Target size={16} /> Needs improvement</h3><ul className="ps-chips">{weak.map(s => <li key={s.name} className="an-chip" data-tone={scoreTone(s.score)}>{s.name}</li>)}</ul></div>
          </section>
        </div>
      </div>

      <section className="ih-insight an-recs" aria-labelledby="an-recs">
        <span className="ih-insight-icon"><AiIcon size={16} /></span>
        <div>
          <strong id="an-recs">ResKit recommendations</strong>
          <ul>
            <li>System design is your biggest gap and a core skill for 2 of your 3 jobs. Aim for two written sessions this week.</li>
            <li>TypeScript improved the most (+12). Move up to hard questions to keep the momentum.</li>
            <li>Data structures slipped by 3 points. A short MCQ refresher would help.</li>
          </ul>
        </div>
        <Link to={hubPath("setup") + "?skill=System%20design"} className="ih-primary">Practise system design <ArrowRight size={15} /></Link>
      </section>
      <InfoNote>Scores reflect your demonstrated practice performance. They are not a guarantee of interview success.</InfoNote>
    </div>
  </ApplicationLayout>;
}
