import { useEffect, useState } from "react";
import type { CSSProperties, FocusEvent } from "react";
import { ArrowRight, X } from "lucide-react";
import { ToastIcon } from "../icons/ToastIcon";
import "./toast.css";

export type ToastTone = "success" | "error" | "info" | "warning";
export type ToastAppearance = "light" | "dark";

export type ToastProps = {
  tone: ToastTone;
  appearance?: ToastAppearance;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
  onDismiss?: () => void;
  /** Milliseconds until dismissal; omit for persistent notifications. */
  duration?: number;
  /** Set only for a static design sample, from 0 to 100. */
  previewProgress?: number;
  designId?: string;
};

export function Toast({ tone, appearance = "light", title, description, action, onDismiss, duration, previewProgress, designId }: ToastProps) {
  const [remaining, setRemaining] = useState(duration ?? 0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const timed = duration !== undefined && duration > 0;
  const paused = hovered || focused;
  const progress = previewProgress ?? (timed ? remaining / duration * 100 : undefined);

  useEffect(() => {
    if (!timed || paused || remaining <= 0) return;
    const start = performance.now();
    const timer = window.setTimeout(() => {
      setRemaining(Math.max(0, remaining - (performance.now() - start)));
    }, Math.min(remaining, 40));
    return () => window.clearTimeout(timer);
  }, [timed, paused, remaining]);

  useEffect(() => {
    if (timed && remaining <= 0) onDismiss?.();
  }, [timed, remaining, onDismiss]);

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  }

  return (
    <article
      className="rk-toast"
      data-tone={tone}
      data-appearance={appearance}
      data-timed={progress !== undefined}
      data-live={!!onDismiss}
      data-design-id={designId}
      data-design-name={tone + " toast"}
      data-design-tokens={"--toast-start --toast-end --toast-border --toast-foreground --toast-body --toast-icon-tint --toast-accent" + (appearance === "dark" ? " --toast-title --toast-symbol" : "")}
      style={{ "--toast-remaining": Math.min(100, Math.max(0, progress ?? 0)) + "%" } as CSSProperties}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
    >
      <ToastIcon tone={tone} appearance={appearance} />
      <div className="rk-toast-copy">
        <div role={onDismiss ? (tone === "error" ? "alert" : "status") : undefined} aria-atomic="true">
          <h3 className="rk-toast-title">{title}</h3>
          <p className="rk-toast-description">{description}</p>
        </div>
        {action && (onDismiss ? (
          <button className="rk-toast-action" type="button" onClick={action.onClick}>
            {action.label}<ArrowRight size={13} aria-hidden="true" />
          </button>
        ) : (
          <span className="rk-toast-action">{action.label}<ArrowRight size={13} aria-hidden="true" /></span>
        ))}
      </div>
      {onDismiss ? (
        <button className="rk-toast-close" type="button" aria-label={"Dismiss " + tone + " notification"} onClick={onDismiss}>
          <X size={17} aria-hidden="true" />
        </button>
      ) : (
        <span className="rk-toast-close" aria-hidden="true"><X size={17} /></span>
      )}
    </article>
  );
}
