import { useMemo, useState } from "react";
import type { ComponentType } from "react";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import type { BannerProps } from "../components/banner/banner-data";
import { hubAssessments, hubJobs, jobSkills, summariseSkills } from "../hub-data";
import "./interview-hub.css";
import "../components/banner/banner.css";

const tabs = ["Overview", "Practice", "Skills", "History"];

/** Section 1 of the redesigned hub: the next interview banner on its own, for choosing a direction. */
export function HubBannerPage({ banner: Banner }: { banner: ComponentType<BannerProps> }) {
  const [jobId, setJobId] = useState(hubJobs[0].id);
  const [notice, setNotice] = useState<{ id: number; title: string }>();
  const job = hubJobs.find(item => item.id === jobId) ?? hubJobs[0];
  const skills = useMemo(() => jobSkills(job, summariseSkills(hubAssessments)), [job]);
  const preview = (title: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title }));

  return (
    <ApplicationLayout activeItem="interview-hub">
      <div className="ih-page" data-design-id="ih-page" data-design-name="Interview Hub" data-design-tokens="--surface-page">
        <header className="ih-header" data-design-id="ih-header">
          <h1>Interview Hub</h1>
          <nav className="ihb-tabs" aria-label="Interview Hub sections">
            {tabs.map((tab, index) => <button key={tab} type="button" aria-current={index === 0 ? "page" : undefined} onClick={index === 0 ? undefined : () => preview(tab)}>{tab}</button>)}
          </nav>
        </header>
        <Banner job={job} skills={skills} onJob={setJobId} onStep={step => preview(step.title)} />
      </div>
      {notice && <div className="ih-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description="This screen is not designed yet." duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </ApplicationLayout>
  );
}
