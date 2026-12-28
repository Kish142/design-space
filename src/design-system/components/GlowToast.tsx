import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";
import "./glow-toast.css";

export type GlowToastTone = "success" | "error" | "info" | "warning";

export type GlowToastAction = { label: string; onClick?: () => void; quiet?: boolean };

export type GlowToastProps = {
  tone?: GlowToastTone;
  title: string;
  description?: ReactNode;
  actions?: GlowToastAction[];
  /** Auto-dismiss delay in ms. Pass 0 to keep the toast until it is closed. */
  duration?: number;
  onClose?: () => void;
  designId?: string;
};

const glyphs: Record<GlowToastTone, ReactNode> = {
  success: <path className="rk-glow-toast-draw" d="M5 12.5l4.5 4.5L19 7.5" />,
  error: (
    <>
      <path className="rk-glow-toast-draw" d="M7 7l10 10" />
      <path className="rk-glow-toast-draw rk-glow-toast-draw-2" d="M17 7L7 17" />
    </>
  ),
  info: (
    <>
      <path className="rk-glow-toast-draw" d="M12 11v6" />
      <path className="rk-glow-toast-draw rk-glow-toast-draw-2" d="M12 7.2v.01" />
    </>
  ),
  warning: (
    <>
      <path className="rk-glow-toast-draw" d="M12 7.5v6" />
      <path className="rk-glow-toast-draw rk-glow-toast-draw-2" d="M12 17v.01" />
    </>
  ),
};

const tokens: Record<GlowToastTone, string> = {
  success: "--success --success-100 --success-200 --success-300",
  error: "--error --error-100 --error-200 --error-300",
  info: "--info --info-100 --info-200 --info-300",
  warning: "--warning --warning-100 --warning-200 --warning-300",
};

export function GlowToast({
  tone = "success",
  title,
  description,
  actions = [],
  duration = 6000,
  onClose,
  designId,
}: GlowToastProps) {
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
      className={"rk-glow-toast" + (leaving ? " rk-glow-toast-out" : "")}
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
      {duration > 0 && (
        <span
          key={cycle}
          className="rk-glow-toast-timer"
          style={{ "--toast-duration": duration + "ms" } as React.CSSProperties}
          aria-hidden="true"
        />
      )}
      <div className="rk-glow-toast-medallion" aria-hidden="true">
        <svg viewBox="0 0 24 24">{glyphs[tone]}</svg>
      </div>
      <div className="rk-glow-toast-body">
        <p className="rk-glow-toast-title">{title}</p>
        {description && <p className="rk-glow-toast-desc">{description}</p>}
        {actions.length > 0 && (
          <div className="rk-glow-toast-actions">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className={
                  "rk-glow-toast-action" + (action.quiet ? " rk-glow-toast-action-quiet" : "")
                }
                onClick={() => {
                  action.onClick?.();
                  close();
                }}
              >
                {action.label}
                {!action.quiet && <ArrowRight size={14} aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        className="rk-glow-toast-close"
        aria-label="Dismiss notification"
        onClick={close}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
