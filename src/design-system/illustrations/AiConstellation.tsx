import type { SVGProps } from "react";

const spark = "M0 -100C12 -40 40 -12 100 0C40 12 12 40 0 100C-12 40 -40 12 -100 0C-40 -12 -12 -40 0 -100Z";

export function AiConstellation(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 220 180" aria-hidden="true" {...props}>
      <path d={spark} transform="translate(146 90) scale(.74)" fill="var(--success-200)" />
      <path d={spark} transform="translate(146 90) scale(.285)" fill="var(--primary-300)" />
      <path d={spark} transform="translate(48 39) scale(.20)" fill="var(--primary-200)" opacity=".55" />
      <path d={spark} transform="translate(71 148) scale(.14)" fill="var(--primary-200)" opacity=".45" />
      <path d={spark} transform="translate(219 4) scale(.37)" fill="var(--primary-200)" opacity=".25" />
      <path d="M100 44L111 33M181 33L192 44M100 136L111 147M181 147L192 136" fill="none" stroke="var(--primary-200)" strokeWidth="2.5" strokeLinecap="round" opacity=".6" />
      <g fill="var(--primary-200)" opacity=".5">
        <circle cx="69" cy="88" r="3" />
        <circle cx="115" cy="15" r="2.5" />
        <circle cx="191" cy="159" r="3" />
        <circle cx="29" cy="125" r="2" />
      </g>
    </svg>
  );
}
