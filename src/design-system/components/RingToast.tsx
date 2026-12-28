import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";
import "./ring-toast.css";

export type RingToastTone = "success" | "error" | "info" | "warning";

export type RingToastAction = { label: string; onClick?: () => void; quiet?: boolean };

export type RingToastProps = {
  tone?: RingToastTone;
  title: string;
  description?: ReactNode;
  actions?: RingToastAction[];
  /** Auto-dismiss delay in ms. Pass 0 to keep the toast until it is closed. */
  duration?: number;
  onClose?: () => void;
  designId?: string;
};

const glyphs: Record<RingToastTone, string> = {
  success: "M5 12.5l4.5 4.5L19 7.5",
  error: "M7 7l10 10M17 7L7 17",
  info: "M12 11v6M12 7.2v.01",
  warning: "M12 7.5v6M12 17v.01",
};

const tokens: Record<RingToastTone, string> = {
  success: "--success --success-100 --success-200 --success-300",
  error: "--error --error-100 --error-200 --error-300",
  info: "--info --info-100 --info-200 --info-300",
  warning: "--warning --warning-100 --warning-200 --warning-300",
};

export function RingToast({
  tone = "success",
  title,
  description,
  actions = [],
  duration = 6000,
  onClose,
  designId,
}: RingToastProps) {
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
      className={"rk-ring-toast" + (leaving ? " rk-ring-toast-out" : "")}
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
      <span className="rk-ring-toast-icon" aria-hidden="true">
        {duration > 0 && (
          <svg
            key={cycle}
            className="rk-ring-toast-ring"
            viewBox="0 0 44 44"
            style={{ "--toast-duration": duration + "ms" } as CSSProperties}
          >
            <circle className="rk-ring-toast-ring-track" cx="22" cy="22" r="20.5" />
            <circle className="rk-ring-toast-ring-fill" cx="22" cy="22" r="20.5" />
          </svg>
        )}
        <span className="rk-ring-toast-badge">
          <svg viewBox="0 0 24 24">
            <path d={glyphs[tone]} />
          </svg>
        </span>
      </span>
      <div className="rk-ring-toast-body">
        <p className="rk-ring-toast-title">{title}</p>
        {description && <p className="rk-ring-toast-desc">{description}</p>}
        {actions.length > 0 && (
          <div className="rk-ring-toast-actions">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className={
                  "rk-ring-toast-action" + (action.quiet ? " rk-ring-toast-action-quiet" : "")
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
        className="rk-ring-toast-close"
        aria-label="Dismiss notification"
        onClick={close}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
