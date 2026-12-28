import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { AssessmentList } from "../components/AssessmentList";
import type { AssessmentFilter } from "../components/AssessmentList";
import { JobPractice } from "../components/JobPractice";
import { ContinueCard, PerformanceCard, PracticeTypes } from "../components/PracticeOverview";
import { SkillAnalysis } from "../components/SkillAnalysis";
import { summariseSkills } from "../hub-data";
import type { Assessment, AssessmentStatus } from "../hub.types";
import "./interview-hub.css";

export function InterviewHubPage({ assessments }: { assessments: Assessment[] }) {
  const [filter, setFilter] = useState<AssessmentFilter>("all");
  const [showAll, setShowAll] = useState(false);
  const [notice, setNotice] = useState<{ id: number; title: string }>();
  const skills = useMemo(() => summariseSkills(assessments), [assessments]);

  // Setup, session and results screens are separate steps, so these actions only confirm the choice for now.
  const preview = (title: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title }));
  const openAssessment = (item: Assessment) => preview(item.title);

  function changeFilter(next: AssessmentFilter) {
    setFilter(next);
    setShowAll(false);
  }

  function showStatus(status: AssessmentStatus) {
    changeFilter(status);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("ih-assessments")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }

  return (
    <ApplicationLayout activeItem="interview-hub">
      <div className="ih-page" data-design-id="ih-page" data-design-name="Interview Hub" data-design-tokens="--surface-page">
        <header className="ih-header" data-design-id="ih-header">
          <div><h1>Interview Hub</h1><p>Practise your skills, prepare for your interviews and see where to improve.</p></div>
          <button type="button" className="ih-primary" onClick={() => preview("New practice")} data-design-id="ih-new"><Plus size={16} aria-hidden="true" /> New practice</button>
        </header>
        <div className="ih-top">
          <ContinueCard assessment={assessments.find(item => item.status === "ongoing")} onOpen={openAssessment} onStart={() => preview("First practice")} />
          <PerformanceCard assessments={assessments} onFilter={showStatus} />
        </div>
        <PracticeTypes assessments={assessments} onStart={preview} />
        <JobPractice assessments={assessments} skills={skills} onOpen={openAssessment} onStart={preview} />
        <SkillAnalysis skills={skills} onStart={preview} />
        <AssessmentList assessments={assessments} filter={filter} showAll={showAll} onFilter={changeFilter} onShowAll={() => setShowAll(true)} onOpen={openAssessment} />
      </div>
      {notice && <div className="ih-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description="This screen is not designed yet." duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </ApplicationLayout>
  );
}
