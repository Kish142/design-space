import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";
import "./trail-toast.css";

export type TrailToastTone = "success" | "error" | "info" | "warning";

export type TrailToastAction = { label: string; onClick?: () => void; quiet?: boolean };

export type TrailToastProps = {
  tone?: TrailToastTone;
  title: string;
  description?: ReactNode;
  actions?: TrailToastAction[];
  /** Auto-dismiss delay in ms. Pass 0 to keep the toast until it is closed. */
  duration?: number;
  onClose?: () => void;
  designId?: string;
};

const glyphs: Record<TrailToastTone, string> = {
  success: "M5 12.5l4.5 4.5L19 7.5",
  error: "M7 7l10 10M17 7L7 17",
  info: "M12 11v6M12 7.2v.01",
  warning: "M12 7.5v6M12 17v.01",
};

const tokens: Record<TrailToastTone, string> = {
  success: "--success --success-100 --success-300 --primary-200",
  error: "--error --error-100 --error-300 --warning",
  info: "--info --info-100 --info-300 --violet-100",
  warning: "--warning --warning-100 --warning-300 --error",
};

export function TrailToast({
  tone = "success",
  title,
  description,
  actions = [],
  duration = 6000,
  onClose,
  designId,
}: TrailToastProps) {
  const [leaving, setLeaving] = useState(false);
  const [cycle, setCycle] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const exit = useRef<number | undefined>(undefined);

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    setLeaving(true);
    exit.current = window.setTimeout(() => onClose?.(), 200);
  }, [onClose]);

  const start = useCallback(() => {
    if (!duration) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(close, duration);
  }, [close, duration]);

  useEffect(() => {
    start();
    return () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(exit.current);
    };
  }, [start]);

  return (
    <div
      className={"rk-trail-toast" + (leaving ? " rk-trail-toast-out" : "")}
      data-tone={tone}
      role={tone === "error" ? "alert" : "status"}
      data-design-id={designId}
      data-design-tokens={tokens[tone]}
      onMouseEnter={() => window.clearTimeout(timer.current)}
      onMouseLeave={() => {
        setCycle((c) => c + 1);
        start();
      }}
    >
      <span
        key={cycle}
        className="rk-trail-toast-trail"
        data-timed={duration > 0 ? "true" : undefined}
        style={{ "--toast-duration": duration + "ms" } as CSSProperties}
        aria-hidden="true"
      />
      <div className="rk-trail-toast-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d={glyphs[tone]} />
        </svg>
      </div>
      <div className="rk-trail-toast-body">
        <p className="rk-trail-toast-title">{title}</p>
        {description && <p className="rk-trail-toast-desc">{description}</p>}
        {actions.length > 0 && (
          <div className="rk-trail-toast-actions">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className={
                  "rk-trail-toast-action" + (action.quiet ? " rk-trail-toast-action-quiet" : "")
                }
                onClick={() => {
                  action.onClick?.();
                  close();
                }}
              >
                {action.label}
                {!action.quiet && <ArrowRight size={13} aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        className="rk-trail-toast-close"
        aria-label="Dismiss notification"
        onClick={close}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
