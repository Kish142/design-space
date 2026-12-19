import { useId } from "react";
import type { ToastTone, ToastAppearance } from "../components/Toast";

export function ToastIcon({ tone, appearance = "light" }: { tone: ToastTone; appearance?: ToastAppearance }) {
  const glowId = useId();
  const dark = appearance === "dark";
  return (
    <svg className="rk-toast-icon" viewBox="0 0 76 76" aria-hidden="true">
      {dark ? (
        <>
          <defs>
            <radialGradient id={glowId}>
              <stop offset="0%" stopColor="var(--toast-accent)" stopOpacity=".28" />
              <stop offset="100%" stopColor="var(--toast-accent)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="38" cy="38" r="37" fill={`url(#${glowId})`} />
          <circle cx="38" cy="38" r="23" stroke="currentColor" strokeOpacity=".33" fill="none" />
          <circle cx="38" cy="38" r="19" stroke="currentColor" strokeWidth="1.6" fill="var(--toast-icon-tint)" />
          <path d="M15.2 21.3A29 29 0 0 1 54 11.5M60.8 54.7A29 29 0 0 1 23.6 63.1"
            fill="none" stroke="var(--toast-accent)" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="54" cy="11.5" r="2.3" fill="currentColor" />
        </>
      ) : (
        <>
          <circle cx="38" cy="38" r="34" fill="var(--toast-icon-tint)" opacity=".25" />
          <circle cx="38" cy="38" r="28" stroke="currentColor" strokeOpacity=".4" strokeDasharray="2 4" fill="none" />
          <circle cx="38" cy="38" r="21" fill="var(--toast-icon-tint)" />
          <circle cx="38" cy="38" r="19.7" stroke="#fff" strokeOpacity=".45" fill="none" />
        </>
      )}
      <g fill="none" stroke={dark ? "var(--toast-symbol)" : "currentColor"} strokeLinecap="round" strokeLinejoin="round">
        {tone === "success" && <path d="M28 38L35 45L48 31" strokeWidth="3.2" />}
        {tone === "error" && <path d="M31 31L45 45M45 31L31 45" strokeWidth="3" />}
        {tone === "info" && <>
          <circle cx="38" cy="38" r="12" strokeWidth="2.3" />
          <path d="M38 37V44" strokeWidth="2.5" />
          <circle cx="38" cy="32" r="1.5" fill={dark ? "var(--toast-symbol)" : "currentColor"} stroke="none" />
        </>}
        {tone === "warning" && <>
          <path d="M38 25L50 47H26Z M38 32V38" strokeWidth="2.5" />
          <circle cx="38" cy="43" r="1.5" fill={dark ? "var(--toast-symbol)" : "currentColor"} stroke="none" />
        </>}
      </g>
      {!dark && <g fill="currentColor" opacity=".45">
        <path d="M12 10Q12 17 19 17Q12 17 12 24Q12 17 5 17Q12 17 12 10M65 51Q65 56 70 56Q65 56 65 61Q65 56 60 56Q65 56 65 51" />
        <circle cx="60" cy="14" r="2.5" />
        <circle cx="17" cy="62" r="2" />
      </g>}
    </svg>
  );
}
