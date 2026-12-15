import { ArrowRight, FileText, BriefcaseBusiness, MessagesSquare, Bot, TrendingUp, LibraryBig } from "lucide-react";
import { Link } from "react-router";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { OnboardingHeader } from "../../components/OnboardingHeader";
import "./welcome.css";

const features = [
  { id: "resume", title: "Resume Studio", description: "Build and tailor professional resumes for different job opportunities.", Icon: FileText, tint: "--success-300", accent: "--success-100", soft: "--success-200" },
  { id: "jobs", title: "Job Applications", description: "Track, organize, and manage your job applications in one place.", Icon: BriefcaseBusiness, tint: "--info-300", accent: "--info-100", soft: "--info-200" },
  { id: "interview", title: "Interview Hub", description: "Practice for interviews and build confidence with AI-powered guidance.", Icon: MessagesSquare, tint: "--violet-300", accent: "--violet-100", soft: "--violet-200" },
  { id: "ai", title: "Ask AI", description: "Get personalized career guidance and help with professional tasks.", Icon: Bot, tint: "--warning-300", accent: "--warning-100", soft: "--warning-200" },
  { id: "growth", title: "Career Growth", description: "Explore career paths, identify skill gaps, and plan your next steps.", Icon: TrendingUp, tint: "--error-300", accent: "--error-100", soft: "--error-200" },
  { id: "library", title: "Career Library", description: "Store and reuse your professional information across resumes and role profiles.", Icon: LibraryBig, tint: "--teal-300", accent: "--teal-100", soft: "--teal-200" },
];

export function WelcomePage() {
  return (
    <OnboardingLayout>
      <div className="ob-welcome">
        <OnboardingHeader title="Welcome to ResKit!" subtitle="Your career. One workspace." description="Manage your career, build tailored resumes, and prepare for your next opportunity — all in one place." />
        <section className="ob-feature-grid" aria-label="ResKit features" data-design-id="feature-grid">
          {features.map(({ id, title, description, Icon, tint, accent, soft }) => (
            <article key={id} className="ob-feature" data-design-id={`feature-card-${id}`} data-design-name={title + " card"} data-design-tokens={`${tint} ${accent} ${soft} --surface-card`} style={{ borderColor: `color-mix(in srgb, var(${soft}) 65%, var(--surface-card))`, background: `linear-gradient(115deg, color-mix(in srgb, var(${tint}) 45%, var(--surface-card)), var(${tint}))` }}>
              <svg className="ob-feature-curve" viewBox="0 0 140 126" aria-hidden="true" data-design-id={`${id}-wave`} data-design-name={title + " decorative wave"} data-design-tokens={soft} style={{ color: `var(${soft})` }}>
                <path d="M0 0H140V100C119 75 94 64 68 53C39 40 17 24 0 0Z" fill="currentColor" opacity="0.35" />
                <path d="M140 0V100C119 75 94 64 68 53C100 39 123 21 140 0Z" fill="currentColor" opacity="0.65" />
              </svg>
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
