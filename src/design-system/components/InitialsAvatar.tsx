import "./components.css";

const tones = ["violet", "info", "teal", "warning", "error", "neutral"] as const;

export function InitialsAvatar({ name }: { name: string }) {
  const normalized = name.trim().replace(/\s+/g, " ");
  const initials = normalized.split(" ").slice(0, 2).map(word => Array.from(word)[0] ?? "").join("").toUpperCase() || "?";
  let hash = 0;
  for (const char of normalized.toLowerCase()) hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  return <span aria-hidden="true" className={"rk-initials rk-initials-" + tones[hash % tones.length]} data-design-id="initials-avatar">{initials}</span>;
}
