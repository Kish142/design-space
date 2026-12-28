import type { ComponentType, CSSProperties, ReactNode } from "react";
import { ArrowRight, BriefcaseBusiness, FileText, Mail, MessagesSquare, Puzzle, TrendingUp, User } from "lucide-react";
import { Link } from "react-router";
import { AiIcon } from "../../../../design-system/icons/AiIcon";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import "./welcome.css";
import "./welcome-all-at-once.css";

type Icon = ComponentType<{ size?: number; strokeWidth?: number }>;
type Tone = "" | "b" | "w" | "v" | "t";
const chip = (label: string, tone: Tone = "") => <span key={label} className={`chip ${tone}`.trim()}>{label}</span>;

const features: { id: string; title: string; stage: string; description: string; Icon: Icon; tint: string; soft: string; accent: string; preview: ReactNode }[] = [
  { id: "profile", title: "My Profile", stage: "Build", description: "One profile powering every resume and application.", Icon: User, tint: "--teal-300", soft: "--teal-200", accent: "--teal-100", preview: [chip("86% complete"), chip("Imported from resume", "b")] },
  { id: "resume", title: "Resume Builder", stage: "Build", description: "Tailored, ATS-ready resumes with live preview.", Icon: FileText, tint: "--success-300", soft: "--success-200", accent: "--success-100", preview: [chip("92% job match"), chip("ATS ready")] },
  { id: "extension", title: "Browser Extension", stage: "Apply", description: "Analyse and autofill jobs on any portal.", Icon: Puzzle, tint: "--info-300", soft: "--info-200", accent: "--info-100", preview: [chip("LinkedIn", "b"), chip("Naukri", "b"), chip("Indeed", "b")] },
  { id: "applications", title: "Applications", stage: "Apply", description: "Track every job from saved to offer.", Icon: BriefcaseBusiness, tint: "--info-300", soft: "--info-200", accent: "--info-100", preview: [<div key="seg" className="seg">{[1, 0.8, 0.6, 0.4, 0.2].map((opacity) => <i key={opacity} style={{ opacity }} />)}</div>, <em key="n">5 stages</em>] },
  { id: "ask-ai", title: "Ask AI", stage: "Prepare", description: "Context-aware answers that know your story.", Icon: AiIcon, tint: "--violet-300", soft: "--violet-200", accent: "--violet-100", preview: [chip("Profile"), chip("Job", "b"), chip("Resume", "v")] },
  { id: "practice", title: "Interview Practice", stage: "Prepare", description: "Scored, adaptive interview practice.", Icon: MessagesSquare, tint: "--violet-300", soft: "--violet-200", accent: "--violet-100", preview: [<div key="bar" className="bar2"><i style={{ width: "78%" }} /></div>, <em key="n">78</em>] },
  { id: "mail", title: "Mail & Calendar", stage: "Prepare", description: "Recruiter mail sorted, interviews remembered.", Icon: Mail, tint: "--warning-300", soft: "--warning-200", accent: "--warning-100", preview: [chip("Interview", "v"), chip("Offer", "t"), chip("Applied")] },
  { id: "career", title: "Career Opportunities", stage: "Advance", description: "Role paths, skill gaps and learning roadmaps.", Icon: TrendingUp, tint: "--error-300", soft: "--error-200", accent: "--error-100", preview: [chip("78% ready"), chip("2 skill gaps", "w")] },
];

const stages = [["Build", "profile & resumes"], ["Apply", "find, tailor & track"], ["Prepare", "practise & ask AI"], ["Advance", "plan what’s next"]];
const next = "/designs/onboarding/personal-information";

export function WelcomeAllAtOncePage() {
  return (
    <OnboardingLayout>
      <div className="wf-page" data-design-id="welcome-all-at-once">
        <header className="wf-head" data-design-id="onboarding-header">
          <div className="bar" data-design-tokens="--primary --primary-200" />
          <div><h1 data-design-tokens="--primary">Welcome to ResKit!</h1><p data-design-tokens="--text-secondary">Your career. One workspace.</p></div>
        </header>
        <section className="fw">
          <aside className="pn" data-design-id="welcome-promise" data-design-tokens="--primary --primary-100 --success-200">
            <span className="tg">YOUR AI CAREER COMPANION</span>
            <h2>Build. Apply. Prepare. Advance.</h2>
            <p>Everything for your job search lives in one workspace, powered by a single career profile that you set up once.</p>
            <div className="st">{stages.map(([name, text], index) => <div key={name}><i>{index + 1}</i><span><b>{name}</b>{text}</span></div>)}</div>
          </aside>
          <div className="gr" data-design-id="feature-grid" aria-label="ResKit features">
            {features.map(({ id, title, stage, description, Icon, tint, soft, accent, preview }) => (
              <article key={id} className="fc" style={{ "--c1": `var(${tint})`, "--c2": `var(${soft})`, "--c3": `var(${accent})` } as CSSProperties} data-design-id={`feature-card-${id}`} data-design-name={`${title} card`} data-design-tokens={`${tint} ${soft} ${accent}`}>
                <div className="top"><span className="ic"><Icon size={22} strokeWidth={1.8} /></span><b>{title}</b><small>{stage}</small></div>
                <span className="d">{description}</span>
                <div className="mn" aria-hidden="true">{preview}</div>
              </article>
            ))}
          </div>
        </section>
        <footer className="wf-foot" data-design-id="welcome-footer">
          <div className="hint">About 5 minutes to set up · you can edit everything later</div>
          <div className="cta">
            <Link className="skip" to={next}>Skip tour</Link>
            <Link className="ob-continue" to={next} data-design-id="set-up-profile" data-design-tokens="--primary --text-inverse">Set up my profile <ArrowRight size={20} /></Link>
          </div>
        </footer>
      </div>
    </OnboardingLayout>
  );
}
