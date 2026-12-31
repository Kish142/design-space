import type { ReactNode } from "react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import "./ask-looks.css";

/* Background and big icon for each Home design. Every drawing is SVG in token colours.
   `Scene` scrolls with the home content; `Frame` stays fixed to the edges and also sits behind chats. */
export type AskLook = "valley" | "bloom" | "map" | "paper" | "silk" | "ivory" | "wash" | "wash-arcs" | "wash-circles" | "wash-dots" | "wash-sparks" | "wash-leaf" | "wash-plain" | "wash-echo" | "wash-mark" | "wash-resume" | "wash-chat" | "wash-steps" | "wash-folds" | "wash-window" | "wash-arch" | "wash-horizon" | "wash-dotted" | "wash-original" | "letter" | "band";

const n = (v: number) => Math.round(v * 10) / 10;
const line = (points: [number, number][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("");
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const spark = "M0-50C4-20 20-4 50 0 20 4 4 20 0 50-4 20-20 4-50 0-20-4-4-20 0-50Z";

/* ---------- Valley: misty ridges at sunrise ---------- */
type Ridge = { base: number; height: number; dip: number; spread?: number; seed: number; tone: string; fade: string };
const ridges: Ridge[] = [
  { base: 262, height: 30, dip: 46, seed: 1.2, tone: "color-mix(in srgb, var(--primary-200) 38%, var(--warning-300))", fade: "var(--warning-300)" },
  { base: 322, height: 34, dip: 60, seed: 3.7, tone: "color-mix(in srgb, var(--primary-200) 72%, var(--primary-300))", fade: "var(--primary-300)" },
  { base: 398, height: 30, dip: 176, spread: 480, seed: 5.1, tone: "color-mix(in srgb, var(--primary) 52%, var(--primary-200))", fade: "var(--primary-300)" },
  { base: 486, height: 24, dip: 120, seed: 8.4, tone: "var(--primary)", fade: "var(--surface-green-soft)" },
];
const ridgeY = (r: Ridge, x: number) => {
  const wave = Math.sin(x / 170 + r.seed) * .55 + Math.sin(x / 71 + r.seed * 2.3) * .3 + Math.sin(x / 29 + r.seed * 4.1) * .15;
  return r.base - r.height * wave + r.dip * Math.exp(-(((x - 1000) / (r.spread ?? 360)) ** 2));
};
const pines = [430, 452, 470, 505, 528, 560, 583, 1392, 1420, 1441, 1470, 1502, 1524, 1566, 1590];

function ValleyScene() {
  const front = ridges[3];
  return <svg className="al-scene" viewBox="0 0 2000 700" width="2000" height="700">
    <defs>
      <linearGradient id="al-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--warning-200)" stopOpacity=".75" /><stop offset=".5" stopColor="var(--warning-300)" /><stop offset="1" stopColor="var(--warning-300)" /></linearGradient>
      {ridges.map((r, i) => <linearGradient key={i} id={`al-ridge-${i}`} x1="0" y1={r.base - r.height} x2="0" y2={r.base + (i === 3 ? 200 : 150)} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={r.tone} /><stop offset="1" stopColor={r.fade} /></linearGradient>)}
    </defs>
    <rect width="2000" height="520" fill="url(#al-sky)" />
    {[330, 250, 178].map(r => <circle key={r} cx="1000" cy="140" r={r} fill="var(--surface-card)" fillOpacity=".3" />)}
    <g className="al-birds" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" fill="none"><path d="M598 150q9-9 16 0 8-9 17 0" /><path d="M646 122q7-7 12 0 6-7 13 0" /><path d="M1372 176q7-7 12 0 6-7 13 0" /></g>
    {ridges.map((r, i) => <g key={i}>
      {i === 3 && <g fill="var(--primary)">{pines.map((x, k) => { const y = ridgeY(front, x) + 6, h = 34 + (k * 13) % 26; return <path key={x} d={`M${x} ${n(y - h)}l${n(h * .2)} ${n(h * .42)}h${n(-h * .07)}l${n(h * .13)} ${n(h * .4)}h${n(-h * .2)}V${n(y)}h${n(-h * .12)}v${n(-h * .18)}h${n(-h * .2)}l${n(h * .13)} ${n(-h * .4)}h${n(-h * .07)}Z`} />; })}</g>}
      <path d={`${line(range(201).map(k => [k * 10, ridgeY(r, k * 10)]))}V700H0Z`} fill={`url(#al-ridge-${i})`} />
    </g>)}
  </svg>;
}

function ValleyIcon() {
  return <svg className="al-icon" viewBox="0 0 140 140">
    <defs><clipPath id="al-sun-clip"><circle cx="70" cy="70" r="54" /></clipPath><linearGradient id="al-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--warning-200)" /><stop offset="1" stopColor="var(--warning)" /></linearGradient></defs>
    <g stroke="var(--warning)" strokeWidth="2.5" strokeLinecap="round">{range(32).map(i => <line key={i} x1="70" y1={i % 2 ? 8 : 4} x2="70" y2="11.5" transform={`rotate(${i * 11.25} 70 70)`} />)}</g>
    <circle cx="70" cy="70" r="54" fill="var(--surface-card)" />
    <g clipPath="url(#al-sun-clip)">
      <rect width="140" height="140" fill="var(--warning-300)" />
      <g className="al-rise"><circle cx="70" cy="66" r="34" fill="url(#al-sun)" /><path d={spark} transform="translate(70 62) scale(.44)" fill="var(--surface-card)" /></g>
      <path d="M10 92c16-14 28-12 42-2s28 6 40-4 26-10 42 4v50H10z" fill="var(--primary-200)" /><path d="M10 106c20-12 36-8 52 0s38 6 72-8v42H10z" fill="var(--primary)" />
    </g>
    <circle cx="70" cy="70" r="54" fill="none" stroke="var(--surface-card)" strokeWidth="4" />
  </svg>;
}

/* ---------- Bloom: leaves growing in from the corners ---------- */
const leaf = (length: number, width: number) => `M0 0C${n(length * .25)} ${-width} ${n(length * .72)} ${n(-width * .9)} ${length} 0 ${n(length * .72)} ${n(width * .9)} ${n(length * .25)} ${width} 0 0Z`;
function Spray({ length, bend, count, size, tones, vein }: { length: number; bend: number; count: number; size: number; tones: [string, string]; vein: string }) {
  const at = (t: number): [number, number] => [length * t, bend * t * t];
  return <g>
    <path d={line(range(21).map(i => at(i / 20)))} fill="none" stroke={tones[0]} strokeWidth="3" strokeLinecap="round" />
    {range(count).flatMap(i => {
      const t = .12 + (i / count) * .86, [x, y] = at(t), angle = Math.atan2(2 * bend * t, length) * 180 / Math.PI, l = size * (1 - t * .5);
      return [-1, 1].map(side => <g key={`${i}${side}`} transform={`translate(${n(x)} ${n(y)}) rotate(${n(angle + side * (56 - t * 22))})`}>
        <path d={leaf(n(l), n(l * .24))} fill={side < 0 ? tones[0] : tones[1]} /><path d={`M6 0H${n(l * .86)}`} stroke={vein} strokeWidth="1.2" strokeOpacity=".6" />
      </g>);
    })}
    <g transform={`translate(${n(at(1)[0])} ${n(at(1)[1])}) rotate(${n(Math.atan2(2 * bend, length) * 180 / Math.PI)})`}><path d={leaf(size * .52, size * .13)} fill={tones[1]} /></g>
  </g>;
}
function Blossom({ x, y, r, tone, heart }: { x: number; y: number; r: number; tone: string; heart: string }) {
  return <g transform={`translate(${x} ${y})`}>{range(6).map(i => <ellipse key={i} cx="0" cy={-r * .62} rx={r * .36} ry={r * .6} fill={tone} stroke="var(--surface-light-ivory)" strokeWidth="1.5" transform={`rotate(${i * 60})`} />)}<circle r={r * .26} fill={heart} /></g>;
}
const greens = { deep: ["var(--primary)", "color-mix(in srgb, var(--primary) 78%, var(--primary-200))"], mid: ["color-mix(in srgb, var(--primary) 34%, var(--primary-200))", "var(--primary-200)"], pale: ["color-mix(in srgb, var(--primary-200) 45%, var(--primary-300))", "var(--primary-300)"] } satisfies Record<string, [string, string]>;

function BloomFrame() {
  return <>
    <svg className="al-corner al-tl" viewBox="0 0 380 380">
      <g transform="translate(-20 34) rotate(8)"><Spray length={300} bend={60} count={8} size={84} tones={greens.pale} vein="var(--surface-card)" /></g>
      <g transform="translate(-14 -14) rotate(34)"><Spray length={250} bend={-50} count={7} size={92} tones={greens.mid} vein="var(--surface-card)" /></g>
      <g transform="translate(-24 96) rotate(52)"><Spray length={210} bend={-70} count={6} size={86} tones={greens.deep} vein="var(--primary-200)" /></g>
      <Blossom x={62} y={118} r={36} tone="var(--error-200)" heart="var(--warning)" /><Blossom x={132} y={72} r={22} tone="var(--warning-200)" heart="var(--warning-100)" />
    </svg>
    <svg className="al-corner al-br" viewBox="0 0 380 380">
      <g transform="translate(400 300) rotate(188)"><Spray length={300} bend={70} count={8} size={84} tones={greens.pale} vein="var(--surface-card)" /></g>
      <g transform="translate(392 392) rotate(226)"><Spray length={270} bend={-50} count={7} size={94} tones={greens.mid} vein="var(--surface-card)" /></g>
      <g transform="translate(396 250) rotate(238)"><Spray length={220} bend={-60} count={6} size={84} tones={greens.deep} vein="var(--primary-200)" /></g>
      <Blossom x={318} y={262} r={36} tone="var(--warning-200)" heart="var(--warning-100)" /><Blossom x={262} y={322} r={24} tone="var(--error-200)" heart="var(--warning)" />
    </svg>
    <svg className="al-corner al-tr" viewBox="0 0 280 280"><g transform="translate(300 40) rotate(158)"><Spray length={230} bend={-46} count={7} size={70} tones={greens.pale} vein="var(--surface-card)" /></g><g transform="translate(296 -14) rotate(136)"><Spray length={190} bend={40} count={6} size={70} tones={greens.mid} vein="var(--surface-card)" /></g></svg>
    <svg className="al-corner al-bl" viewBox="0 0 280 280"><g transform="translate(-16 250) rotate(-24)"><Spray length={220} bend={-46} count={7} size={70} tones={greens.pale} vein="var(--surface-card)" /></g><g transform="translate(-14 296) rotate(-52)"><Spray length={200} bend={40} count={6} size={72} tones={greens.mid} vein="var(--surface-card)" /></g></svg>
  </>;
}

function BloomIcon() {
  const layers: [number, number, number, string, string][] = [[12, 64, 15, "var(--error-200)", "0"], [10, 50, 14, "color-mix(in srgb, var(--error-200) 55%, var(--warning-200))", "18"], [8, 37, 12, "var(--warning-200)", "0"]];
  const petal = (l: number, w: number) => `M0 0C${-w * 1.25} ${n(-l * .42)} ${-w} ${n(-l * .82)} 0 ${-l} ${w} ${n(-l * .82)} ${w * 1.25} ${n(-l * .42)} 0 0Z`;
  return <svg className="al-icon" viewBox="-70 -70 140 140">
    {layers.map(([count, l, w, tone, turn], k) => <g key={k} className="al-petals" style={{ animationDelay: `${k * 90}ms` }}>{range(count).map(i => <g key={i} transform={`rotate(${i * 360 / count + Number(turn)})`}><path d={petal(l, w)} fill={tone} stroke="var(--surface-light-ivory)" strokeWidth="1.5" /><path d={`M0 -18V${n(-l * .74)}`} stroke="var(--error)" strokeOpacity=".22" strokeWidth="1.2" strokeLinecap="round" /></g>)}</g>)}
    <circle r="23" fill="var(--primary)" />{range(20).map(i => <circle key={i} cx="0" cy="-26.5" r="1.7" fill="var(--warning)" transform={`rotate(${i * 18})`} />)}
    <path d={spark} transform="scale(.32)" fill="var(--text-inverse)" />
  </svg>;
}

/* ---------- Map: contour lines on deep forest ---------- */
const contour = (cx: number, cy: number, r: number, seed: number) => `${line(range(73).map(i => {
  const a = i * Math.PI / 36, wobble = 1 + .13 * Math.sin(a * 2 + seed) + .08 * Math.sin(a * 3 + seed * 2.1) + .04 * Math.sin(a * 5 + seed * 3.3 + r / 60);
  return [cx + Math.cos(a) * r * wobble * 1.5, cy + Math.sin(a) * r * wobble];
}))}Z`;
const peaks: [number, number, number, number][] = [[560, 110, 1, 12], [1450, 190, 4, 12], [1000, 520, 2.4, 8]];
function Contours() {
  return <g fill="none">{peaks.flatMap(([x, y, seed, count], p) => range(count).map(i => <path key={`${p}-${i}`} d={contour(x, y, 16 + i * 21, seed)} strokeWidth={i % 4 === 0 ? 1.8 : 1} strokeOpacity={i % 4 === 0 ? .5 : .28} />))}</g>;
}
function MapScene() {
  return <svg className="al-scene" viewBox="0 0 2000 440" width="2000" height="440">
    <defs><clipPath id="al-map-clip"><path d="M0 0H2000V352Q1000 444 0 352Z" /></clipPath></defs>
    <g clipPath="url(#al-map-clip)"><rect width="2000" height="440" fill="var(--primary)" /><g stroke="var(--primary-200)"><Contours /></g>
      <path d="M470 330C560 262 640 300 706 236S800 118 912 132" fill="none" stroke="var(--warning-200)" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
      <path d="M1088 140c110-8 130 86 214 74s78-96 158-128" fill="none" stroke="var(--warning-200)" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
      {[[706, 236], [1302, 214]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="9" fill="var(--primary)" stroke="var(--warning-200)" strokeWidth="2" /><circle cx={x} cy={y} r="3.5" fill="var(--warning-200)" /></g>)}
      <g transform="translate(1462 70)"><path d="M0 18C-13 3-13-14 0-14S13 3 0 18Z" fill="var(--warning-200)" /><circle cy="-2" r="4.5" fill="var(--primary)" /></g>
    </g>
    <path d="M0 352Q1000 444 2000 352" fill="none" stroke="var(--warning-200)" strokeWidth="3" />
  </svg>;
}
function MapFrame() { return <svg className="al-scene al-map-quiet" viewBox="0 0 2000 900" width="2000" height="900"><g stroke="var(--primary-200)"><Contours /></g></svg>; }

function MapIcon() {
  return <svg className="al-icon" viewBox="-70 -70 140 140">
    <defs><linearGradient id="al-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--warning-300)" /><stop offset=".5" stopColor="var(--warning-200)" /><stop offset="1" stopColor="var(--warning)" /></linearGradient></defs>
    <circle r="65" fill="url(#al-gold)" /><circle r="57" fill="var(--primary-100)" /><circle r="57" fill="none" stroke="var(--warning-100)" strokeOpacity=".5" strokeWidth="1.5" />
    <g stroke="var(--warning-200)" strokeLinecap="round">{range(48).map(i => <line key={i} y1="-52" y2={i % 12 === 0 ? -41 : i % 4 === 0 ? -46 : -49} strokeWidth={i % 12 === 0 ? 2.6 : 1.2} transform={`rotate(${i * 7.5})`} />)}</g>
    <circle r="36" fill="none" stroke="var(--primary-200)" strokeOpacity=".5" />
    <g className="al-needle">
      <g transform="rotate(45) scale(.5)"><path d={spark} fill="var(--primary-200)" /></g>
      {range(4).map(i => <g key={i} transform={`rotate(${i * 90})`}><path d={`M0 ${i ? -38 : -47}L7-7 0 0Z`} fill={i ? "var(--warning)" : "var(--error)"} /><path d={`M0 ${i ? -38 : -47}L-7-7 0 0Z`} fill={i ? "var(--warning-300)" : "var(--error-200)"} /></g>)}
    </g>
    <circle r="5.5" fill="var(--primary)" stroke="var(--warning-200)" strokeWidth="2" />
  </svg>;
}

/* ---------- Paper: cut layers framing the page ---------- */
const opening = (rx: number, ry: number, seed: number) => `${line(range(121).map(i => {
  const a = i * Math.PI / 60, c = Math.cos(a), s = Math.sin(a), wobble = 1 + .035 * Math.sin(a * 5 + seed) + .025 * Math.sin(a * 8 + seed * 1.7);
  return [700 + Math.sign(c) * Math.abs(c) ** .62 * rx * wobble, 450 + Math.sign(s) * Math.abs(s) ** .62 * ry * wobble * (s > 0 ? 1.28 : 1)];
}))}Z`;
const sheets: [number, number, number, string][] = [
  [545, 392, 2.2, "var(--warning-300)"], [580, 412, 4.6, "var(--warning-200)"], [612, 430, .8, "var(--primary-300)"], [644, 446, 3.4, "var(--primary-200)"], [678, 466, 5.7, "color-mix(in srgb, var(--primary) 62%, var(--primary-200))"], [712, 486, 1.6, "var(--primary)"],
];
function PaperFrame() {
  return <svg className="al-fill" viewBox="0 0 1400 900" preserveAspectRatio="none">
    {sheets.map(([rx, ry, seed, tone]) => <path key={rx} className="al-sheet" d={`M-60-60H1460V960H-60Z${opening(rx, ry, seed)}`} fillRule="evenodd" fill={tone} />)}
  </svg>;
}
function PaperIcon() {
  const star = (count: number, long: number, short: number, light: string, dark: string, turn = 0) => <g transform={`rotate(${turn})`}>{range(count).map(i => { const half = Math.PI / count, x = n(Math.sin(half) * short), y = n(-Math.cos(half) * short); return <g key={i} transform={`rotate(${i * 360 / count})`}><path d={`M0 0V${-long}L${x} ${y}Z`} fill={dark} /><path d={`M0 0V${-long}L${-x} ${y}Z`} fill={light} /></g>; })}</g>;
  return <svg className="al-icon" viewBox="-70 -70 140 140">
    <g className="al-fold">{star(8, 66, 40, "var(--primary-200)", "color-mix(in srgb, var(--primary) 55%, var(--primary-200))", 22.5)}</g>
    <g className="al-fold" style={{ animationDelay: "80ms" }}>{star(8, 54, 30, "var(--primary)", "var(--primary-100)")}</g>
    <g className="al-fold" style={{ animationDelay: "160ms" }}>{star(4, 44, 15, "var(--warning-300)", "var(--warning-200)")}</g>
  </svg>;
}

/* ---------- Silk: engraved lines drawn through the icon ---------- */
const thread = (k: number, middle: number, flip: number) => line(range(101).map(i => {
  const x = i * 20, d = (x - 1000) / 1000, open = Math.abs(d) ** 1.35, side = d < 0 ? -1 : 1;
  return [x, middle + k * (7 + open * 215) + Math.sin(d * 5.2 + k * 1.1 * flip) * 118 * open * side + open * 46];
}));
function SilkScene() {
  return <svg className="al-scene" viewBox="0 0 2000 520" width="2000" height="520">
    <defs>
      <linearGradient id="al-silk-a" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="1700" y2="0"><stop offset="0" stopColor="var(--primary-200)" /><stop offset=".5" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--warning)" /></linearGradient>
      <linearGradient id="al-silk-b" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="1700" y2="0"><stop offset="0" stopColor="var(--warning)" /><stop offset=".5" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--primary-200)" /></linearGradient>
    </defs>
    <g fill="none" strokeWidth="1.1">{range(34).map(i => <path key={`a${i}`} d={thread(i / 16.5 - 1, 140, 1)} stroke="url(#al-silk-a)" strokeOpacity=".5" />)}{range(26).map(i => <path key={`b${i}`} d={thread(i / 12.5 - 1, 140, -1.6)} stroke="url(#al-silk-b)" strokeOpacity=".42" />)}</g>
  </svg>;
}
function SilkIcon() {
  return <svg className="al-icon" viewBox="-70 -70 140 140">
    <circle r="67" fill="var(--surface-card)" />
    <g className="al-turn" fill="none" strokeWidth="1"><g stroke="var(--primary)" strokeOpacity=".75">{range(20).map(i => <ellipse key={i} rx="65" ry="27" transform={`rotate(${i * 9})`} />)}</g><g stroke="var(--warning)" strokeOpacity=".85">{range(16).map(i => <ellipse key={i} rx="47" ry="32" transform={`rotate(${i * 11.25})`} />)}</g></g>
    <circle r="28" fill="var(--primary)" /><circle r="28" fill="none" stroke="var(--surface-card)" strokeWidth="3" /><path d={spark} transform="scale(.4)" fill="var(--text-inverse)" />
  </svg>;
}

/* ---------- Simple and classic: plain surfaces, one flat icon each ---------- */
const Spark = ({ scale, fill }: { scale: number; fill: string }) => <path d={spark} transform={`scale(${scale})`} fill={fill} />;
/** Solid seal with a fine gold ring. */
const SealIcon = () => <svg className="al-icon" viewBox="-50 -50 100 100"><circle r="48.5" fill="none" stroke="var(--warning-200)" strokeWidth="1.5" /><circle r="42" fill="var(--primary)" /><Spark scale={.44} fill="var(--text-inverse)" /></svg>;
/** Outline only. */
const RingIcon = () => <svg className="al-icon" viewBox="-50 -50 100 100"><circle r="47" fill="var(--surface-card)" stroke="var(--primary)" strokeWidth="2" /><Spark scale={.48} fill="var(--primary)" /></svg>;
/** The mark on its own between two rules, like a letterhead. */
const LetterIcon = () => <svg className="al-icon" viewBox="-50 -50 100 100"><g stroke="var(--border-strong)" strokeWidth="1.5"><path d="M-150 0H-54" /><path d="M54 0H150" /></g><Spark scale={.76} fill="var(--primary)" /></svg>;
/** White seal sitting on the edge of the green band. */
const BandIcon = () => <svg className="al-icon" viewBox="-50 -50 100 100"><circle r="49" fill="var(--surface-card)" /><circle r="42" fill="none" stroke="var(--primary)" strokeWidth="1.5" /><Spark scale={.46} fill="var(--primary)" /></svg>;

/** Soft green wash with a few small shapes tucked into the corners. */
const Dots = ({ x, y }: { x: number; y: number }) => <g fill="var(--primary-200)">{range(12).map(i => <circle key={i} cx={x + (i % 4) * 12} cy={y + Math.floor(i / 4) * 12} r="1.6" />)}</g>;
function WashFrame() {
  return <>
    <i className="al-wash" />
    <svg className="al-nook al-nook-tl" viewBox="0 0 150 190"><g fill="none" stroke="var(--primary-200)" strokeWidth="1.5"><path d="M0 104A104 104 0 00104 0" /><path d="M0 126A126 126 0 00126 0" strokeOpacity=".5" /></g><circle cx="89" cy="89" r="5" fill="var(--warning-200)" /><Dots x={22} y={148} /></svg>
    <svg className="al-nook al-nook-tr" viewBox="0 0 150 190"><circle cx="112" cy="104" r="15" fill="none" stroke="var(--primary-200)" strokeWidth="5" /><g transform="translate(62 84) scale(.17)"><path d={spark} fill="var(--warning)" fillOpacity=".7" /></g><path d="M66 140l12 20H54z" fill="none" stroke="var(--teal-200)" strokeWidth="3" strokeLinejoin="round" /></svg>
    <svg className="al-nook al-nook-bl" viewBox="0 0 150 190"><path d="M0 104A86 86 0 0186 190H0Z" fill="var(--primary-300)" /><path d="M0 78A112 112 0 01112 190" fill="none" stroke="var(--primary-200)" strokeWidth="1.5" /><g transform="translate(92 92) scale(.2)"><path d={spark} fill="var(--primary-200)" /></g></svg>
    <svg className="al-nook al-nook-br" viewBox="0 0 150 190"><path d="M150 78A112 112 0 0038 190" fill="none" stroke="var(--primary-200)" strokeWidth="1.5" /><path d="M150 112A78 78 0 0072 190H150Z" fill="var(--warning-300)" /><Dots x={96} y={30} /><circle cx="52" cy="112" r="5" fill="var(--primary-200)" /></svg>
  </>;
}

/* Lighter corners for the same wash: one motif, two opposite corners. */
const Nook = ({ at, children }: { at: "tl" | "tr" | "bl" | "br"; children: ReactNode }) => <svg className={`al-nook al-nook-${at}`} viewBox="0 0 150 190">{children}</svg>;
const ArcsFrame = () => <><i className="al-wash" />
  <Nook at="tr"><g fill="none" stroke="var(--primary-200)" strokeWidth="1.5"><path d="M46 0A104 104 0 00150 104" /><path d="M22 0A128 128 0 00150 128" strokeOpacity=".5" /></g></Nook>
  <Nook at="bl"><g fill="none" stroke="var(--primary-200)" strokeWidth="1.5"><path d="M0 104A86 86 0 0186 190" /><path d="M0 80A110 110 0 01110 190" strokeOpacity=".5" /></g></Nook>
</>;
const CirclesFrame = () => <><i className="al-wash" />
  <Nook at="tr"><path d="M30 0A120 120 0 00150 120V0Z" fill="var(--primary-300)" /></Nook>
  <Nook at="bl"><path d="M0 100A90 90 0 0190 190H0Z" fill="var(--primary-300)" /></Nook>
</>;
const DotsFrame = () => <><i className="al-wash" />
  <Nook at="tr"><Dots x={92} y={76} /></Nook><Nook at="bl"><Dots x={22} y={142} /></Nook>
</>;
const SparksFrame = () => <><i className="al-wash" />
  <Nook at="tr"><g transform="translate(112 98) scale(.24)"><path d={spark} fill="var(--primary-200)" /></g><g transform="translate(82 124) scale(.12)"><path d={spark} fill="var(--warning)" fillOpacity=".7" /></g></Nook>
  <Nook at="bl"><g transform="translate(40 146) scale(.24)"><path d={spark} fill="var(--primary-200)" /></g><g transform="translate(70 120) scale(.12)"><path d={spark} fill="var(--warning)" fillOpacity=".7" /></g></Nook>
</>;
const Sprig = () => <g fill="none" stroke="var(--primary-200)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M0 0C34-6 66-26 92-60" />{([[24, -6, -58], [24, -6, 18], [50, -20, -74], [50, -20, 4], [72, -38, -92], [72, -38, -12], [92, -60, -54]] as const).map(([x, y, turn]) => <path key={`${x}${turn}`} d={leaf(27, 6.5)} transform={`translate(${x} ${y}) rotate(${turn})`} />)}</g>;
const LeafFrame = () => <><i className="al-wash" />
  <Nook at="bl"><g transform="translate(-4 176)"><Sprig /></g></Nook>
  <Nook at="tr"><g transform="translate(154 72) rotate(180)"><Sprig /></g></Nook>
</>;

/* Shapes with a reason: the ResKit AI mark, a resume, a question and its answer, career steps. */
const PlainFrame = () => <i className="al-wash" />;
/** Rings spreading from the big icon itself, faded out before the greeting. */
const EchoScene = () => <svg className="al-scene al-echo" viewBox="0 0 2000 230" width="2000" height="230"><g fill="none" stroke="var(--primary-200)" strokeWidth="1.5">{[76, 112, 154, 202, 256].map((r, i) => <circle key={r} cx="1000" cy="116" r={r} strokeOpacity={n(.85 - i * .15)} />)}</g></svg>;
const MarkFrame = () => <><i className="al-wash" /><AiIcon className="al-mark-large" size={225} /></>;
const Sheet = () => <g strokeWidth="1.5" strokeLinecap="round"><rect width="92" height="122" rx="8" fill="var(--surface-card)" stroke="var(--primary-200)" /><circle cx="21" cy="22" r="8" fill="var(--primary-300)" /><g stroke="var(--primary-200)"><path d="M37 18H72M37 27H60" /><g strokeOpacity=".55"><path d="M13 46H79M13 57H79M13 68H62M13 86H79M13 97H79M13 108H54" /></g></g></g>;
const ResumeFrame = () => <><i className="al-wash" />
  <Nook at="bl"><g transform="translate(-22 92) rotate(-10)"><Sheet /></g><g transform="translate(26 88) rotate(9)"><Sheet /></g></Nook>
  <Nook at="tr"><g transform="translate(92 66) rotate(12)"><Sheet /></g></Nook>
</>;
const bubble = "M12 0H92A12 12 0 01104 12V46A12 12 0 0192 58H34L20 72V58H12A12 12 0 010 46V12A12 12 0 0112 0Z";
const ChatFrame = () => <><i className="al-wash" />
  <Nook at="tr"><g transform="translate(130 74) scale(-1 1)" strokeWidth="1.5" strokeLinecap="round"><path d={bubble} fill="var(--surface-card)" stroke="var(--primary-200)" /><path d="M22 23H82M44 36H82" stroke="var(--primary-200)" /></g></Nook>
  <Nook at="bl"><g transform="translate(22 92)" strokeWidth="1.5" strokeLinecap="round"><path d={bubble} fill="var(--primary-300)" stroke="var(--primary-200)" /><g transform="translate(24 29) scale(.2)"><path d={spark} fill="var(--primary)" /></g><path d="M44 23H86M44 36H72" stroke="var(--primary-200)" /></g></Nook>
</>;
const StepsFrame = () => <><i className="al-wash" />
  <Nook at="br"><path d="M10 190V166H45V138H80V110H115V82H150V190Z" fill="var(--primary-300)" /><path d="M10 190V166H45V138H80V110H115V82H150" fill="none" stroke="var(--primary-200)" strokeWidth="1.5" strokeLinejoin="round" /><g transform="translate(132 58) scale(.24)"><path d={spark} fill="var(--primary)" /></g></Nook>
</>;

/* ---------- Full backgrounds: the whole surface is the design, nothing is placed on top ---------- */
/** Satin folds: each crease is one curve, shaded by copies of itself that fade away below it. */
const creases: [number, number, number, number][] = [[-70, 330, 120, .4], [150, 300, 110, 1.5], [400, 260, 120, 2.5], [640, 250, 100, 3.6], [860, 210, 90, 4.7]];
const crease = (y: number, tilt: number, wave: number, phase: number, drop: number) => line(range(57).map(i => { const x = i * 25; return [x, y + tilt * (1 - x / 1400) + Math.sin(x / 260 + phase) * wave * .55 + Math.sin(x / 140 + phase * 2) * wave * .12 + drop * (1 + .35 * Math.sin(x / 300 + phase))]; }));
const FoldsFrame = () => <svg className="al-cover" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice">
  <defs><filter id="al-satin" x="-5%" y="-10%" width="110%" height="120%"><feGaussianBlur stdDeviation="4" /></filter></defs>
  <rect width="1400" height="900" fill="var(--surface-green-soft)" />
  {creases.map(([y, tilt, wave, phase]) => <g key={y} fill="none" stroke="var(--primary-200)" strokeWidth="10"><g filter="url(#al-satin)">{range(30).map(k => <path key={k} d={crease(y, tilt, wave, phase, k * 6)} strokeOpacity={n((1 - k / 30) ** 2 * 100 * .2) / 100} />)}</g><path d={crease(y, tilt, wave, phase, -9)} stroke="var(--surface-green-soft)" strokeWidth="14" /></g>)}
</svg>;
/** Morning light falling through a window onto a pale wall. */
const WindowFrame = () => <svg className="al-cover" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="al-pane" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--surface-card)" /><stop offset="1" stopColor="var(--surface-card)" stopOpacity=".35" /></linearGradient><filter id="al-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7" /></filter></defs>
  <rect width="1400" height="900" fill="var(--primary-300)" />
  <g filter="url(#al-soft)" transform="matrix(1 .16 -.62 1 470 -190)" fill="url(#al-pane)">{range(3).flatMap(col => range(4).map(row => <rect key={`${col}${row}`} x={col * 300} y={row * 290} width="272" height="262" />))}</g>
</svg>;
/** Nested arches, like an open doorway around the content. */
const arch = (half: number, top: number) => `M${700 - half} 900V${top + half * .62}A${half} ${n(half * .62)} 0 01${700 + half} ${top + half * .62}V900Z`;
const ArchFrame = () => <svg className="al-cover" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMin slice">
  <rect width="1400" height="900" fill="var(--primary-300)" />
  {([[640, -52, 30], [555, -8, 55], [470, 36, 100]] as const).map(([half, top, tint]) => <path key={half} d={arch(half, top)} fill={`color-mix(in srgb, var(--surface-card) ${tint}%, var(--primary-300))`} stroke="var(--surface-card)" strokeWidth="1.5" />)}
</svg>;
/** Three long, calm curves rising across the lower half. */
const HorizonFrame = () => <svg className="al-cover" viewBox="0 0 1400 900" preserveAspectRatio="none">
  <defs>{["al-h0", "al-h1", "al-h2"].map((id, i) => <linearGradient key={id} id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={`color-mix(in srgb, var(--primary-200) ${8 + i * 9}%, var(--surface-card))`} /><stop offset="1" stopColor={`color-mix(in srgb, var(--primary-200) ${20 + i * 16}%, var(--surface-card))`} /></linearGradient>)}</defs>
  <rect width="1400" height="900" fill="var(--surface-card)" />
  <path d="M0 520C360 640 760 420 1400 150V900H0Z" fill="url(#al-h0)" /><path d="M0 690C420 760 860 610 1400 330V900H0Z" fill="url(#al-h1)" /><path d="M0 840C480 870 960 780 1400 540V900H0Z" fill="url(#al-h2)" />
</svg>;
/** Evenly spaced dots: a little at the top, slowly fading out before the message box. */
const DottedFrame = () => <><i className="al-wash" /><i className="al-dotted" /></>;

/** The first Ask ResKit background (soft colour and fine dots) without its drawn shapes. */
const OriginalFrame = () => <><i className="an-blob an-blob-1" /><i className="an-blob an-blob-2" /><i className="an-blob an-blob-3" /><i className="an-dots" /></>;

const looks: Record<AskLook, { Scene?: () => ReactNode; Frame?: () => ReactNode; Icon: () => ReactNode }> = {
  valley: { Scene: ValleyScene, Icon: ValleyIcon },
  bloom: { Frame: BloomFrame, Icon: BloomIcon },
  map: { Scene: MapScene, Frame: MapFrame, Icon: MapIcon },
  paper: { Frame: PaperFrame, Icon: PaperIcon },
  silk: { Scene: SilkScene, Icon: SilkIcon },
  ivory: { Icon: SealIcon },
  wash: { Frame: WashFrame, Icon: RingIcon },
  "wash-arcs": { Frame: ArcsFrame, Icon: RingIcon },
  "wash-circles": { Frame: CirclesFrame, Icon: RingIcon },
  "wash-dots": { Frame: DotsFrame, Icon: RingIcon },
  "wash-sparks": { Frame: SparksFrame, Icon: RingIcon },
  "wash-leaf": { Frame: LeafFrame, Icon: RingIcon },
  "wash-plain": { Frame: PlainFrame, Icon: RingIcon },
  "wash-echo": { Frame: PlainFrame, Scene: EchoScene, Icon: RingIcon },
  "wash-mark": { Frame: MarkFrame, Icon: RingIcon },
  "wash-resume": { Frame: ResumeFrame, Icon: RingIcon },
  "wash-chat": { Frame: ChatFrame, Icon: RingIcon },
  "wash-steps": { Frame: StepsFrame, Icon: RingIcon },
  "wash-folds": { Frame: FoldsFrame, Icon: RingIcon },
  "wash-window": { Frame: WindowFrame, Icon: RingIcon },
  "wash-arch": { Frame: ArchFrame, Icon: RingIcon },
  "wash-horizon": { Frame: HorizonFrame, Icon: RingIcon },
  "wash-dotted": { Frame: DottedFrame, Icon: RingIcon },
  "wash-original": { Frame: OriginalFrame, Icon: RingIcon },
  letter: { Frame: () => <i className="al-rule" />, Icon: LetterIcon },
  band: { Scene: () => <i className="al-band" />, Icon: BandIcon },
};

/** Fixed behind the page. In a chat, a scene that normally scrolls is shown here, faded, instead. */
export function LookFrame({ look, chat }: { look: AskLook; chat: boolean }) {
  const { Scene, Frame } = looks[look], Fixed = Frame ?? (chat ? Scene : undefined);
  return <div className="al-frame" data-chat={chat} aria-hidden="true">{Fixed && <Fixed />}</div>;
}
export function LookScene({ look }: { look: AskLook }) {
  const { Scene } = looks[look];
  return Scene ? <div className="al-scene-wrap" aria-hidden="true"><Scene /></div> : null;
}
export function LookIcon({ look }: { look: AskLook }) {
  const { Icon } = looks[look];
  return <span className="al-icon-wrap" aria-hidden="true"><Icon /></span>;
}
export function LookMark({ thinking }: { thinking: boolean }) {
  return <span className="al-mark" data-thinking={thinking} aria-hidden="true"><AiIcon size={16} /></span>;
}
