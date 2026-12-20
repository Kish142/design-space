import { useCallback, useEffect, useState, type ComponentType } from "react";
import { ArrowRight, BriefcaseBusiness, ChevronLeft, ChevronRight, FileText, Mail, MessagesSquare, Puzzle, TrendingUp, User } from "lucide-react";
import { Link } from "react-router";
import { AiIcon } from "../../../../design-system/icons/AiIcon";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { spotlightFeatures, type SpotlightIcon } from "./spotlightData";
import "./welcome.css";
import "./welcome-spotlight.css";

const AUTOPLAY_MS = 4000;
const AUTOPLAY_SLIDES = 5; // the strongest five play once, then the tour rests
const SEEN_KEY = "reskit-welcome-seen";

function hasSeenWelcome() {
  try { return window.localStorage.getItem(SEEN_KEY) === "1"; } catch { return false; }
}
const icons: Record<SpotlightIcon, ComponentType<{ size?: number; strokeWidth?: number }>> = { User, FileText, Puzzle, BriefcaseBusiness, AiIcon, MessagesSquare, Mail, TrendingUp };

export function WelcomeSpotlightPage() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(() => !hasSeenWelcome());
  const count = spotlightFeatures.length;
  const go = useCallback((index: number) => { setAutoplay(false); setActive((index + count) % count); }, [count]);

  useEffect(() => {
    try { window.localStorage.setItem(SEEN_KEY, "1"); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    if (!autoplay || paused || active >= AUTOPLAY_SLIDES - 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActive((current) => current + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused, autoplay]);
  const playing = autoplay && !paused && active < AUTOPLAY_SLIDES - 1;

  return (
    <OnboardingLayout>
      <div className="ws-spot" data-design-id="welcome-spotlight">
        <header className="ws-head" data-design-id="onboarding-header">
          <div className="bar" data-design-tokens="--primary --primary-200" />
          <div>
            <h1 data-design-tokens="--primary">Welcome to ResKit!</h1>
            <p data-design-tokens="--text-secondary">Your career. One workspace.</p>
          </div>
          <Link className="ob-continue ws-head-cta" to="/designs/onboarding/personal-information" data-design-id="set-up-profile-top" data-design-tokens="--primary --text-inverse">Set up my profile <ArrowRight size={20} /></Link>
        </header>

        <nav className="tabs" aria-label="ResKit features" data-design-id="feature-tabs" data-design-tokens="--surface-muted --primary">
          {spotlightFeatures.map(({ id, title, icon }, index) => {
            const Icon = icons[icon];
            return (
              <button key={id} type="button" className={index === active ? "tb on" : "tb"} aria-pressed={index === active} aria-label={title} onClick={() => go(index)}>
                <Icon size={17} strokeWidth={1.8} />
                <span>{title}</span>
              </button>
            );
          })}
        </nav>

        <section className="hero" aria-roledescription="carousel" aria-label="Feature spotlight" data-design-id="feature-spotlight" data-design-tokens="--primary --primary-100 --success-200" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          {spotlightFeatures.map((feature, index) => (
            <article key={feature.id} className={index === active ? "sl on" : "sl"} aria-hidden={index !== active} data-design-id={`spotlight-${feature.id}`}>
              <div>
                <span className="ws-tag">{feature.phase}</span>
                <h2>{feature.headline}</h2>
                <p>{feature.description}</p>
                <ul>{feature.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
              </div>
              <div className="vis" aria-hidden="true" dangerouslySetInnerHTML={{ __html: feature.mock }} />
              <span className="no" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            </article>
          ))}
          {playing && <i key={active} className="tmr" style={{ animation: `ws-timer ${AUTOPLAY_MS}ms linear forwards` }} />}
        </section>

        <footer className="ws-foot" data-design-id="welcome-footer">
          <div className="arrows">
            <button type="button" aria-label="Previous feature" onClick={() => go(active - 1)}><ChevronLeft size={18} /></button>
            <button type="button" aria-label="Next feature" onClick={() => go(active + 1)}><ChevronRight size={18} /></button>
          </div>
          <div className="cnt" aria-live="polite"><b>{String(active + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}</div>
          <div className="cta">
            <Link className="skip" to="/designs/onboarding/personal-information">Skip tour</Link>
            <Link className="ob-continue" to="/designs/onboarding/personal-information" data-design-id="set-up-profile" data-design-tokens="--primary --text-inverse">Set up my profile <ArrowRight size={20} /></Link>
          </div>
        </footer>
      </div>
    </OnboardingLayout>
  );
}
