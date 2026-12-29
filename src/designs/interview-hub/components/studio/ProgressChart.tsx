import { useEffect, useRef, useState } from "react";
import type { PastSession } from "../../studio.types";
import { levelLabels, sessionRating } from "../../studio-data";
import { Choice } from "./StudioParts";

type Metric = "rating" | "content" | "communication";
const read: Record<Metric, (session: PastSession) => number> = { rating: sessionRating, content: session => session.content, communication: session => session.communication };
const height = 210;
const left = 26;
const right = 34;
const y = (value: number) => 14 + (5 - value) * ((height - 44) / 4);

export function ProgressChart({ sessions }: { sessions: PastSession[] }) {
  const [metric, setMetric] = useState<Metric>("rating");
  const [active, setActive] = useState<number>();
  // Draw at the real width, so text and dots keep their size on large screens.
  const plot = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(620);
  useEffect(() => {
    const node = plot.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const values = sessions.map(read[metric]);
  const step = (width - left - right) / Math.max(1, sessions.length - 1);
  const x = (index: number) => left + index * step;
  const line = values.map((value, index) => `${index ? "L" : "M"}${x(index)} ${y(value)}`).join("");
  const last = values.length - 1;
  const change = values[last] - values[0];
  const shown = active === undefined ? undefined : sessions[active];

  return (
    <section className="st-card st-progress" aria-labelledby="st-progress-title" data-design-id="st-progress" data-design-name="Progress over time">
      <header>
        <div><h2 id="st-progress-title">Progress over time</h2><p>{change >= 0 ? "Up" : "Down"} {Math.abs(change).toFixed(1)} since {sessions[0].date}</p></div>
        <Choice<Metric> label="Show" value={metric} onChange={setMetric} options={[{ id: "rating", label: "Overall" }, { id: "content", label: "Answers" }, { id: "communication", label: "Communication" }]} />
      </header>
      <div className="st-plot" ref={plot} onPointerLeave={() => setActive(undefined)}>
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Rating out of 5 for each interview: ${sessions.map((session, index) => `${session.date} ${values[index].toFixed(1)}`).join(", ")}`}>
          <defs><linearGradient id="st-area" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#087A70" stopOpacity=".18" /><stop offset="1" stopColor="#087A70" stopOpacity="0" /></linearGradient></defs>
          {[1, 2, 3, 4, 5].map(mark => <g key={mark}><path d={`M${left} ${y(mark)}H${width - right}`} className="st-grid" /><text x="0" y={y(mark) + 4}>{mark}</text></g>)}
          <path d={`${line}L${x(last)} ${y(1)}L${x(0)} ${y(1)}Z`} fill="url(#st-area)" />
          {active !== undefined && <path d={`M${x(active)} ${y(5)}V${y(1)}`} className="st-cross" />}
          <path d={line} className="st-line" />
          {values.map((value, index) => <circle key={sessions[index].id} cx={x(index)} cy={y(value)} r={index === active || index === last ? 5.5 : 4} className="st-dot" />)}
          <text x={x(last) + 11} y={y(values[last]) + 5} className="st-endvalue">{values[last].toFixed(1)}</text>
          {sessions.map((session, index) => <text key={session.id} x={x(index)} y={height - 4} textAnchor={index === 0 ? "start" : "middle"}>{session.date}</text>)}
          {sessions.map((session, index) => <rect key={session.id} x={x(index) - step / 2} y="0" width={step} height={height} fill="transparent" onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)} />)}
        </svg>
        {shown && active !== undefined && <div className="st-tip" data-side={active > last / 2 ? "left" : "right"} style={{ left: `${(x(active) / width) * 100}%` }}><strong>{values[active].toFixed(1)} / 5</strong><span>{shown.title}</span><span>{shown.date} · {levelLabels[shown.level]}</span></div>}
      </div>
    </section>
  );
}
