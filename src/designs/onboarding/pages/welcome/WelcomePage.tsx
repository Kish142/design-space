import { ArrowRight, FileText, BriefcaseBusiness, MessagesSquare, Bot, TrendingUp, LibraryBig } from "lucide-react";
import { Link } from "react-router";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { OnboardingHeader } from "../../components/OnboardingHeader";
import "./welcome.css";

const features = [
  { id: "resume", title: "Resume Studio", description: "Build and tailor professional resumes for different job opportunities.", Icon: FileText, tint: "--success-300", accent: "--success-100", soft: "--success-200" },
  { id: "jobs", title: "Job Applications", description: "Track, organize, and manage your job applications in one place.", Icon: BriefcaseBusiness, tint: "--info-300", accent: "--info-100", soft: "--info-200" },
  { id: "interview", title: "Interview Hub", description: "Practice for interviews and build confidence with AI-powered guidance.", Icon: MessagesSquare, tint: "--warning-300", accent: "--warning-100", soft: "--warning-200" },
  { id: "ai", title: "Ask AI", description: "Get personalized career guidance and help with professional tasks.", Icon: Bot, tint: "--surface-tint", accent: "--primary", soft: "--primary-300" },
  { id: "growth", title: "Career Growth", description: "Explore career paths, identify skill gaps, and plan your next steps.", Icon: TrendingUp, tint: "--surface-green-highlight", accent: "--success-100", soft: "--success-200" },
  { id: "library", title: "Career Library", description: "Store and reuse your professional information across resumes and role profiles.", Icon: LibraryBig, tint: "--info-300", accent: "--accent-navy", soft: "--info-200" },
];

export function WelcomePage() {
  return (
    <OnboardingLayout>
      <div className="ob-welcome">
        <OnboardingHeader title="Welcome to ResKit!" subtitle="Your career. One workspace." description="Manage your career, build tailored resumes, and prepare for your next opportunity — all in one place." />
        <section className="ob-feature-grid" aria-label="ResKit features" data-design-id="feature-grid">
          {features.map(({ id, title, description, Icon, tint, accent, soft }) => (
            <article key={id} className="ob-feature" data-design-id={`feature-card-${id}`} data-design-name={title + " card"} data-design-tokens={`${tint} ${accent} ${soft} --surface-card`} style={{ background: `linear-gradient(115deg, var(${tint}), var(--surface-card))` }}>
              <span className="ob-feature-curve" aria-hidden="true" style={{ background: `var(${soft})` }} />
              <div className="ob-feature-icon" data-design-id={`${id}-icon`} data-design-name={title + " icon"} data-design-tokens={`${soft} ${accent}`} style={{ background: `var(${soft})`, color: `var(${accent})` }}><Icon size={38} strokeWidth={1.7} /></div>
              <div className="ob-feature-copy"><h3 data-design-id={`${id}-title`} data-design-tokens="--text-primary">{title}</h3><p data-design-id={`${id}-description`} data-design-tokens="--text-secondary">{description}</p></div>
            </article>
          ))}
        </section>
        <footer className="ob-welcome-footer" data-design-id="welcome-footer">
          <button type="button" className="ob-skip" aria-disabled="true" title="Preview only — skip flow not implemented" data-design-id="set-up-later">Set up later</button>
          <Link className="ob-continue" to="/designs/onboarding/personal-information" data-design-id="set-up-profile" data-design-tokens="--primary --text-inverse">Set up my profile <ArrowRight size={20} /></Link>
        </footer>
      </div>
    </OnboardingLayout>
  );
}
