import type { ComponentType, CSSProperties } from "react";
import { ArrowRight, BriefcaseBusiness, FileText, Mail, MessagesSquare, Puzzle, TrendingUp, User } from "lucide-react";
import { Link } from "react-router";
import { AiIcon } from "../../../../design-system/icons/AiIcon";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { spotlightFeatures, type SpotlightIcon } from "./spotlightData";
import "./welcome.css";
import "./welcome-product-wall.css";

type Icon = ComponentType<{ size?: number; strokeWidth?: number }>;
const icons: Record<SpotlightIcon, Icon> = { User, FileText, Puzzle, BriefcaseBusiness, AiIcon, MessagesSquare, Mail, TrendingUp };
const tones = [
  ["--teal-300", "--teal-200", "--teal-100"], ["--success-300", "--success-200", "--success-100"],
  ["--info-300", "--info-200", "--info-100"], ["--info-300", "--info-200", "--info-100"],
  ["--violet-300", "--violet-200", "--violet-100"], ["--violet-300", "--violet-200", "--violet-100"],
  ["--warning-300", "--warning-200", "--warning-100"], ["--error-300", "--error-200", "--error-100"],
];
const captions = ["One profile, reused everywhere", "Resumes tailored to each job", "Job match on any portal", "Every application tracked", "Answers that know your story", "Practice that scores you", "Recruiter mail, sorted", "See where you can go"];
const stages = ["Build", "Apply", "Prepare", "Advance"];
const next = "/designs/onboarding/personal-information";

export function WelcomeProductWallPage() {
  return (
    <OnboardingLayout>
      <div className="wp-page" data-design-id="welcome-product-wall">
        <header className="wp-head" data-design-id="onboarding-header">
          <div className="bar" data-design-tokens="--primary --primary-200" />
          <div><h1 data-design-tokens="--primary">Welcome to ResKit!</h1><p data-design-tokens="--text-secondary">Your career. One workspace.</p></div>
        </header>
        <div className="hh">
          <h2>Everything for your job search, <em>in one workspace.</em></h2>
          <div className="sg">{stages.map((stage, index) => <span key={stage}><i>{index + 1}</i>{stage}</span>)}</div>
        </div>
        <section className="wall" aria-label="ResKit features" data-design-id="product-wall">
          {spotlightFeatures.map((feature, index) => {
            const Icon = icons[feature.icon];
            const [tint, soft, accent] = tones[index];
            return (
              <article key={feature.id} className="wt" style={{ "--c1": `var(${tint})`, "--c2": `var(${soft})`, "--c3": `var(${accent})` } as CSSProperties} data-design-id={`wall-tile-${feature.id}`} data-design-name={`${feature.title} tile`} data-design-tokens={`${tint} ${soft} ${accent}`}>
                <div className="lb"><span className="ic"><Icon size={16} strokeWidth={1.9} /></span><b>{feature.id === "career-opportunities" ? "Careers" : feature.title}</b><small>{feature.phase}</small></div>
                <div className="pic" aria-hidden="true"><div className={index === 3 ? "sc k5" : "sc"}><div className="vis" dangerouslySetInnerHTML={{ __html: feature.mock }} /></div></div>
                <div className="cap">{captions[index]}</div>
              </article>
            );
          })}
        </section>
        <footer className="wp-foot" data-design-id="welcome-footer">
          <div className="hint">About 5 minutes to set up · edit anything later</div>
          <div className="cta">
            <Link className="skip" to={next}>Skip tour</Link>
            <Link className="ob-continue" to={next} data-design-id="set-up-profile" data-design-tokens="--primary --text-inverse">Set up my profile <ArrowRight size={20} /></Link>
          </div>
        </footer>
      </div>
    </OnboardingLayout>
  );
}
