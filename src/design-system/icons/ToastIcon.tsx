import type { ToastTone } from "../components/Toast";

export function ToastIcon({ tone }: { tone: ToastTone }) {
  return (
    <svg className="rk-toast-icon" viewBox="0 0 76 76" aria-hidden="true">
      <circle cx="38" cy="38" r="34" fill="var(--toast-icon-tint)" opacity=".25" />
      <circle cx="38" cy="38" r="28" stroke="currentColor" strokeOpacity=".4" strokeDasharray="2 4" fill="none" />
      <circle cx="38" cy="38" r="21" fill="var(--toast-icon-tint)" />
      <circle cx="38" cy="38" r="19.7" stroke="#fff" strokeOpacity=".45" fill="none" />
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {tone === "success" && <path d="M28 38L35 45L48 31" strokeWidth="3.2" />}
        {tone === "error" && <path d="M31 31L45 45M45 31L31 45" strokeWidth="3" />}
        {tone === "info" && <>
          <circle cx="38" cy="38" r="12" strokeWidth="2.3" />
          <path d="M38 37V44" strokeWidth="2.5" />
          <circle cx="38" cy="32" r="1.5" fill="currentColor" stroke="none" />
        </>}
        {tone === "warning" && <>
          <path d="M38 25L50 47H26Z M38 32V38" strokeWidth="2.5" />
          <circle cx="38" cy="43" r="1.5" fill="currentColor" stroke="none" />
        </>}
      </g>
      <g fill="currentColor" opacity=".45">
        <path d="M12 10Q12 17 19 17Q12 17 12 24Q12 17 5 17Q12 17 12 10M65 51Q65 56 70 56Q65 56 65 61Q65 56 60 56Q65 56 65 51" />
        <circle cx="60" cy="14" r="2.5" />
        <circle cx="17" cy="62" r="2" />
      </g>
    </svg>
  );
}
