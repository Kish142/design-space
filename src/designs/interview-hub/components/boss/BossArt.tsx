import { useId } from "react";

export type HelperMood = "ready" | "proud" | "sorry";

/** The AI helper. It leans over the top edge of the card it wrote. */
export function HelperBot({ mood = "ready", className }: { mood?: HelperMood; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 150 112" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`body-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#CDBBFA" /><stop offset="1" stopColor="#6D40CB" /></linearGradient>
        <linearGradient id={`face-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2C2350" /><stop offset="1" stopColor="#443080" /></linearGradient>
      </defs>
      <path d="M75 22V11" stroke="#6D40CB" strokeWidth="4" strokeLinecap="round" /><circle cx="75" cy="9" r="6" fill="#FFDA5E" />
      <path d="M36 112c0-20 17-31 39-31s39 11 39 31z" fill={`url(#body-${id})`} />
      <rect x="26" y="44" width="12" height="24" rx="6" fill="#6D40CB" /><rect x="112" y="44" width="12" height="24" rx="6" fill="#6D40CB" />
      <rect x="33" y="21" width="84" height="68" rx="26" fill="#fff" /><rect x="33" y="21" width="84" height="68" rx="26" fill="#DDD2FA" opacity=".45" />
      <rect x="41" y="30" width="68" height="49" rx="19" fill={`url(#face-${id})`} />
      {mood === "sorry"
        ? <path d="M57 50h9M84 50h9" stroke="#BCEBE4" strokeWidth="4.5" strokeLinecap="round" />
        : mood === "proud"
          ? <path d="M56 53c2-6 9-6 11 0M83 53c2-6 9-6 11 0" stroke="#BCEBE4" strokeWidth="4.5" strokeLinecap="round" />
          : <g fill="#BCEBE4"><rect x="58" y="44" width="7.5" height="13" rx="3.75" /><rect x="85" y="44" width="7.5" height="13" rx="3.75" /></g>}
      <path d={mood === "sorry" ? "M69 68c3-4 9-4 12 0" : "M68 65c3 5 11 5 14 0"} stroke="#BCEBE4" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="51" cy="63" r="4" fill="#F2A7C3" opacity=".55" /><circle cx="99" cy="63" r="4" fill="#F2A7C3" opacity=".55" />
      <path d="M22 26l2.4 5.6 5.6 2.4-5.6 2.4L22 42l-2.4-5.6L14 34l5.6-2.4z" fill="#6D40CB" /><circle cx="133" cy="30" r="4" fill="#BCEBE4" />
    </svg>
  );
}

const wave = [18, 34, 52, 30, 64, 82, 46, 70, 96, 58, 38, 76, 100, 66, 42, 84, 54, 90, 62, 36, 72, 48, 80, 56, 30, 60, 40, 22];

export function VoiceWave() {
  return <div className="boss-wave" aria-hidden="true">{wave.map((height, index) => <i key={index} style={{ height: `${height}%`, animationDelay: `${index * -90}ms` }} />)}</div>;
}

export function PersonArt({ tone, upset = false }: { tone: "rose" | "teal"; upset?: boolean }) {
  const [shirt, back] = tone === "rose" ? ["#D9697F", "#FDE6E3"] : ["#087A70", "#DDF4EF"];
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill={back} />
      {tone === "rose" && <path d="M17 31c0-13 7-19 15-19s15 6 15 19v17H17z" fill="#3B2A24" />}
      <path d="M12 64c1-13 9-19 20-19s19 6 20 19z" fill={shirt} /><path d="M27 39h10v8a5 5 0 01-10 0z" fill="#D9A07A" />
      <circle cx="32" cy="30" r="11.5" fill="#EDBB94" />
      {tone === "rose"
        ? <><path d="M20 29c1-10 8-13 12-13s11 3 12 13c-6-1-10-4-12-8-2 4-6 7-12 8z" fill="#3B2A24" /><path d={upset ? "M28 36.5c2-2 6-2 8 0" : "M28 35c2 2 6 2 8 0"} stroke="#8A4B35" strokeWidth="1.7" strokeLinecap="round" /></>
        : <><path d="M20 28c-1-10 6-14 12-14s13 4 12 14c-2-4-4-6-6-7-5 2-10 2-13 1-3 1-4 3-5 6z" fill="#2C211D" /><path d="M28 35c2 2 6 2 8 0" stroke="#8A4B35" strokeWidth="1.7" strokeLinecap="round" /></>}
      <circle cx="28" cy="30" r="1.4" fill="#2C211D" /><circle cx="36" cy="30" r="1.4" fill="#2C211D" />
    </svg>
  );
}
