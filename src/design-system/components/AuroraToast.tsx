import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";
import "./aurora-toast.css";

export type AuroraToastTone = "success" | "error" | "info" | "warning";

export type AuroraToastAction = { label: string; onClick?: () => void; quiet?: boolean };

export type AuroraToastProps = {
  tone?: AuroraToastTone;
  /** Short status label above the title, such as "Saved". */
  label?: string;
  title: string;
  description?: ReactNode;
  actions?: AuroraToastAction[];
  /** Auto-dismiss delay in ms. Pass 0 to keep the toast until it is closed. */
  duration?: number;
  onClose?: () => void;
  designId?: string;
};

const glyphs: Record<AuroraToastTone, string> = {
  success: "M5 12.5l4.5 4.5L19 7.5",
  error: "M7 7l10 10M17 7L7 17",
  info: "M12 11v6M12 7.2v.01",
  warning: "M12 7.5v6M12 17v.01",
};

const tokens: Record<AuroraToastTone, string> = {
  success: "--success --success-100 --success-200 --primary-200",
  error: "--error --error-100 --error-200 --warning",
  info: "--info --info-100 --info-200 --violet-100",
  warning: "--warning --warning-100 --warning-200 --error",
};

export function AuroraToast({
  tone = "success",
  label,
  title,
  description,
  actions = [],
  duration = 6000,
  onClose,
  designId,
}: AuroraToastProps) {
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
      className={"rk-aurora-toast" + (leaving ? " rk-aurora-toast-out" : "")}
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
      <span className="rk-aurora-toast-aurora" aria-hidden="true" />
      <div className="rk-aurora-toast-orb" aria-hidden="true">
        <span className="rk-aurora-toast-orbit" />
        <svg viewBox="0 0 24 24">
          <path d={glyphs[tone]} />
        </svg>
      </div>
      <div className="rk-aurora-toast-body">
        {label && <p className="rk-aurora-toast-label">{label}</p>}
        <p className="rk-aurora-toast-title">{title}</p>
        {description && <p className="rk-aurora-toast-desc">{description}</p>}
        {actions.length > 0 && (
          <div className="rk-aurora-toast-actions">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className={
                  "rk-aurora-toast-action" + (action.quiet ? " rk-aurora-toast-action-quiet" : "")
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
        className="rk-aurora-toast-close"
        aria-label="Dismiss notification"
        onClick={close}
      >
        <X size={15} aria-hidden="true" />
      </button>
      {duration > 0 && (
        <span
          key={cycle}
          className="rk-aurora-toast-timer"
          style={{ "--toast-duration": duration + "ms" } as CSSProperties}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
