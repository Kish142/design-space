import type { SkillSummary } from "../../hub.types";

type Point = [x: number, y: number];
const segments: [Point, Point, Point, Point][] = [
  [[-20, 338], [160, 262], [270, 356], [410, 300]],
  [[410, 300], [550, 244], [610, 214], [712, 256]],
  [[712, 256], [814, 298], [872, 206], [968, 150]],
];
const road = `M${segments[0][0]}` + segments.map(([, a, b, c]) => `C${a} ${b} ${c}`).join("");

/** Point on the road, where 0 is the start and 1 is the interview flag. */
function along(progress: number): Point {
  const position = Math.min(progress, 0.9999) * segments.length;
  const [p0, p1, p2, p3] = segments[Math.floor(position)];
  const t = position % 1;
  const u = 1 - t;
  const axis = (i: 0 | 1) => u ** 3 * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t ** 3 * p3[i];
  return [axis(0), axis(1)];
}

const ringRadius = 21;
const ring = 2 * Math.PI * ringRadius;

function Stop({ at: [x, y], name, result }: { at: Point; name: string; result?: SkillSummary }) {
  const centre = y - 50;
  const width = name.length * 6.6 + 24;
  return (
    <g data-level={result?.level ?? "untested"} className="ihf-stop">
      <ellipse cx={x} cy={y} rx="11" ry="4.5" fill="#044635" opacity=".22" />
      <path d={`M${x - 9} ${centre + 22}L${x} ${y}L${x + 9} ${centre + 22}Z`} fill="#fff" />
      <circle cx={x} cy={centre} r="27" fill="#fff" className="ihf-stop-pin" />
      <circle cx={x} cy={centre} r={ringRadius} className="ihf-stop-track" />
      {result && <circle cx={x} cy={centre} r={ringRadius} className="ihf-stop-ring" strokeDasharray={`${(result.percent / 100) * ring} ${ring}`} transform={`rotate(-90 ${x} ${centre})`} />}
      <text x={x} y={centre + 5} className="ihf-stop-score">{result ? result.percent + "%" : "New"}</text>
      <rect x={x - width / 2} y={y + 10} width={width} height="24" rx="12" fill="#fff" className="ihf-stop-pin" />
      <text x={x} y={y + 26} className="ihf-stop-name">{name}</text>
    </g>
  );
}

function Tree({ x, y, scale = 1, tone = "#4FAE8A" }: { x: number; y: number; scale?: number; tone?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><rect x="-2" y="-10" width="4" height="12" rx="2" fill="#8B6B4A" /><path d="M0-50L15-18H8L18-6H-18L-8-18H-15Z" fill={tone} /><path d="M0-50L15-18H8L18-6H0Z" fill="#044635" opacity=".14" /></g>;
}

/** A road through the job's required skills, strongest first, ending at the interview. */
export function JourneyScene({ skills, ending }: { skills: { name: string; result?: SkillSummary }[]; ending: string }) {
  const stops = [...skills].reverse();
  const [flagX, flagY] = along(1);
  return (
    <svg className="ihf-journey-scene" viewBox="0 0 1062 372" preserveAspectRatio="xMidYMax slice" role="img" aria-label={"Skills on the way to your interview. " + stops.map(stop => `${stop.name}: ${stop.result ? stop.result.percent + "%" : "not tested"}`).join(", ")}>
      <defs>
        <linearGradient id="ihf-sky" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F1FBF6" /><stop offset=".5" stopColor="#E6F4FC" /><stop offset="1" stopColor="#FFE9D6" /></linearGradient>
        <radialGradient id="ihf-sun"><stop stopColor="#FFE08A" /><stop offset=".3" stopColor="#FFDD9A" stopOpacity=".75" /><stop offset="1" stopColor="#FFDDAA" stopOpacity="0" /></radialGradient>
        <linearGradient id="ihf-hill-far" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#D9D0F5" /><stop offset="1" stopColor="#E9EEFA" /></linearGradient>
        <linearGradient id="ihf-hill-mid" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#B9E6D3" /><stop offset="1" stopColor="#D9F2E6" /></linearGradient>
        <linearGradient id="ihf-hill-near" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9EDBBF" /><stop offset="1" stopColor="#5FB893" /></linearGradient>
      </defs>
      <rect width="1062" height="372" fill="url(#ihf-sky)" />
      <circle cx="800" cy="92" r="130" fill="url(#ihf-sun)" /><circle cx="800" cy="92" r="30" fill="#FFD977" />
      <g fill="#fff" opacity=".92"><path d="M560 74a16 16 0 0131-6 13 13 0 0121 6 10 10 0 011 20h-51a10 10 0 01-2-20z" /><path d="M895 50a12 12 0 0123-5 10 10 0 0117 5 8 8 0 010 15h-39a8 8 0 01-1-15z" /></g>
      <path d="M380 260L520 130l70 62 82-98 96 104 88-74 206 150v138H380z" fill="url(#ihf-hill-far)" />
      <path d="M672 94l-24 29 16 8 10-9 12 12 12-10z" fill="#fff" opacity=".85" />
      <path d="M0 272c150-60 280-40 420-24s220-70 360-58 190-70 282-62v244H0z" fill="url(#ihf-hill-mid)" />
      <path d="M0 312c140-46 250 24 420-20s250-70 380-34 180-72 262-78v192H0z" fill="url(#ihf-hill-near)" />
      <Tree x={470} y={262} scale={0.7} tone="#7CC7A8" /><Tree x={498} y={258} scale={0.95} /><Tree x={628} y={228} scale={0.7} tone="#7CC7A8" /><Tree x={842} y={218} scale={0.85} /><Tree x={866} y={212} scale={0.6} tone="#7CC7A8" /><Tree x={1036} y={190} scale={0.9} />
      <path d={road} stroke="#2F8E6C" strokeOpacity=".28" strokeWidth="30" fill="none" transform="translate(0 5)" />
      <path d={road} stroke="#FFF8E8" strokeWidth="25" fill="none" strokeLinecap="round" /><path d={road} stroke="#E3C98F" strokeWidth="2" strokeDasharray="9 9" fill="none" />
      {stops.map((stop, index) => <Stop key={stop.name} at={along(0.17 + (index * 0.66) / Math.max(stops.length - 1, 1))} name={stop.name} result={stop.result} />)}
      <ellipse cx={flagX} cy={flagY + 1} rx="17" ry="6" fill="#044635" opacity=".25" />
      <path d={`M${flagX} ${flagY}V${flagY - 92}`} stroke="#044635" strokeWidth="4.5" strokeLinecap="round" /><path d={`M${flagX + 2} ${flagY - 90}c20-12 34 10 60-2v38c-26 12-40-10-60 2z`} fill="#D34B53" />
      <rect x={flagX - 48} y={flagY + 12} width="116" height="26" rx="13" fill="#044635" /><text x={flagX + 10} y={flagY + 29} className="ihf-flag-text">{ending}</text>
    </svg>
  );
}
