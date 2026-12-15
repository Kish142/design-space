import { Award } from "lucide-react";
import "./components.css";

export function AcademicScore({ label, score }: { label: string; score: string }) {
  if (!score.trim()) return null;
  return <div className="rk-academic-score" data-design-id="academic-score" data-design-tokens="--violet-300 --violet-100 --violet-200">
    <Award size={16} aria-hidden="true" />
    <span>{label}</span>
    <span className="rk-academic-score-divider" aria-hidden="true" />
    <strong>{score}</strong>
  </div>;
}
