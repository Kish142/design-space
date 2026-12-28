export type ThumbKind = "mcq" | "code" | "resume" | "ai" | "scene";

/** Small previews of each practice screen. Decorative. */
export function PracticeThumb({ kind }: { kind: ThumbKind }) {
  return (
    <svg className="st-thumb" data-kind={kind} viewBox="0 0 240 104" fill="none" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect x="34" y="18" width="172" height="110" rx="10" fill="#fff" stroke="var(--thumb-line)" />
      {kind === "mcq" && <>
        <rect x="48" y="31" width="92" height="6" rx="3" fill="#C9D5CE" />
        {[48, 68, 88].map((top, index) => <g key={top}><rect x="48" y={top} width="144" height="15" rx="5" fill={index === 1 ? "var(--thumb)" : "#F2F5F3"} /><circle cx="58" cy={top + 7.5} r="3.2" fill={index === 1 ? "#fff" : "#C9D5CE"} /><rect x="67" y={top + 5} width={[70, 92, 56][index]} height="5" rx="2.5" fill={index === 1 ? "#fff" : "#C9D5CE"} /></g>)}
      </>}
      {kind === "code" && <>
        <rect x="34" y="18" width="172" height="110" rx="10" fill="#17302B" /><path d="M34 36h172" stroke="#fff" opacity=".12" />
        <g strokeWidth="5" strokeLinecap="round"><path d="M50 51h24" stroke="#F0B95B" /><path d="M82 51h52" stroke="#8FD6C4" /><path d="M62 66h40" stroke="#B9A6EF" /><path d="M110 66h62" stroke="#DCE9E4" /><path d="M62 81h28" stroke="#F0B95B" /><path d="M98 81h44" stroke="#DCE9E4" /><path d="M50 96h8" stroke="#8FD6C4" /></g>
        <circle cx="46" cy="27" r="2.5" fill="#fff" opacity=".4" /><circle cx="54" cy="27" r="2.5" fill="#fff" opacity=".4" />
      </>}
      {kind === "resume" && <>
        <rect x="48" y="31" width="58" height="8" rx="4" fill="#4D6056" /><path d="M48 48h144" stroke="#E1E7E3" />
        <rect x="46" y="56" width="126" height="13" rx="3" fill="#FFDF9C" /><path d="M51 62.5h114" stroke="#6E6237" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M50 81h132M50 95h98" stroke="#C9D5CE" strokeWidth="5" strokeLinecap="round" />
      </>}
      {kind === "ai" && <>
        <path d="M50 35h112M50 51h84M50 85h120M50 101h64" stroke="#C9D5CE" strokeWidth="5" strokeLinecap="round" />
        <rect x="44" y="60" width="152" height="15" rx="5" fill="#FBE0E2" /><path d="M50 67.5h96" stroke="#AF303B" strokeWidth="4.5" strokeLinecap="round" /><path d="M181 63v9M181 63h8l-2 2.5 2 2.5h-8" stroke="#AF303B" strokeWidth="1.8" fill="#AF303B" />
      </>}
      {kind === "scene" && <>
        <rect x="48" y="31" width="92" height="25" rx="9" fill="#F2F5F3" /><path d="M59 40h68M59 48h42" stroke="#B4C3BB" strokeWidth="4" strokeLinecap="round" />
        <rect x="98" y="65" width="94" height="25" rx="9" fill="var(--thumb)" /><path d="M109 74h70M109 82h46" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </>}
    </svg>
  );
}
