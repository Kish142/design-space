import type { SVGProps } from "react";

export function EmptyStateIllustration(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 220 180" width={220} height={180} aria-hidden="true" {...props}>
    <ellipse cx="110" cy="91" rx="78" ry="71" fill="var(--surface-green-soft)" />
    <ellipse cx="110" cy="159" rx="59" ry="6" fill="var(--primary-300)" />
    <g transform="rotate(-12 83 80)"><rect x="48" y="36" width="70" height="102" rx="9" fill="var(--primary-300)" stroke="var(--primary-200)" strokeWidth="1.4" /><path d="M63 60H102M63 73H94M63 86H102" stroke="var(--primary-200)" strokeWidth="3" strokeLinecap="round" /></g>
    <rect x="83" y="44" width="80" height="108" rx="9" fill="var(--surface-card)" stroke="var(--primary-200)" strokeWidth="1.6" />
    <rect x="96" y="59" width="54" height="26" rx="5" fill="var(--surface-tint)" />
    <path d="M98 100H148M98 112H140M98 124H130" stroke="var(--border-strong)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="157" cy="132" r="23" fill="var(--primary-300)" stroke="var(--primary-200)" strokeWidth="1.6" />
    <path d="M157 122V142M147 132H167" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M174 20C176 29 181 34 190 36C181 38 176 43 174 52C172 43 167 38 158 36C167 34 172 29 174 20Z" fill="var(--success-200)" />
    <path d="M34 88Q36 96 44 98Q36 100 34 108Q32 100 24 98Q32 96 34 88Z" fill="var(--primary-200)" opacity=".65" />
    <circle cx="194" cy="89" r="3" fill="var(--primary-200)" /><circle cx="57" cy="151" r="3" fill="var(--success-200)" />
  </svg>;
}
