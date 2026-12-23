/** Decorative interview scene for the practice studio greeting. */
export function StudioScene() {
  return (
    <svg className="ihf-scene" viewBox="0 0 300 176" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ihf-screen" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#D8F4E8" /><stop offset=".55" stopColor="#E6E9FC" /><stop offset="1" stopColor="#EBDDFB" /></linearGradient>
        <linearGradient id="ihf-green" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#4FB595" /><stop offset="1" stopColor="#044635" /></linearGradient>
        <linearGradient id="ihf-violet" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#BBA3F6" /><stop offset="1" stopColor="#6D40CB" /></linearGradient>
        <linearGradient id="ihf-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFE9A8" /><stop offset="1" stopColor="#E8A33A" /></linearGradient>
        <filter id="ihf-soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#044635" floodOpacity=".16" /></filter>
      </defs>
      <ellipse cx="150" cy="164" rx="104" ry="8" fill="#044635" opacity=".09" />
      <g filter="url(#ihf-soft)"><rect x="70" y="30" width="160" height="112" rx="16" fill="#fff" /><rect x="78" y="38" width="144" height="96" rx="10" fill="url(#ihf-screen)" /></g>
      <path d="M132 142h36l5 18h-46z" fill="#D4E3E7" /><rect x="112" y="158" width="76" height="6" rx="3" fill="#92B1BC" />
      <circle cx="150" cy="76" r="17" fill="#F6C9A6" /><path d="M132 76c-3-19 8-27 19-26 13 0 21 9 17 26-3-8-6-11-11-13-7 4-17 4-22 3-2 3-3 6-3 10z" fill="#3B2A24" />
      <path d="M112 134c2-23 17-35 38-35s36 12 38 35z" fill="url(#ihf-green)" /><path d="M140 100l10 14 10-14-3-5h-14z" fill="#fff" />
      <path d="M144 81c3 4 9 4 12 0" stroke="#8A4B35" strokeWidth="1.8" strokeLinecap="round" /><circle cx="143.5" cy="74" r="1.6" fill="#3B2A24" /><circle cx="156.5" cy="74" r="1.6" fill="#3B2A24" />
      <g filter="url(#ihf-soft)"><path d="M14 44h66a12 12 0 0112 12v22a12 12 0 01-12 12H46l-13 12V90H26a12 12 0 01-12-12V56z" fill="#fff" /><rect x="26" y="56" width="50" height="6" rx="3" fill="#DDD2FA" /><rect x="26" y="69" width="34" height="6" rx="3" fill="#EDE7FC" /></g>
      <g filter="url(#ihf-soft)"><path d="M214 88h58a12 12 0 0112 12v20a12 12 0 01-12 12h-6v11l-12-11h-40a12 12 0 01-12-12v-20a12 12 0 0112-12z" fill="url(#ihf-violet)" /><rect x="216" y="100" width="54" height="5.5" rx="2.7" fill="#fff" /><rect x="216" y="112" width="36" height="5.5" rx="2.7" fill="#fff" opacity=".65" /></g>
      <g filter="url(#ihf-soft)"><circle cx="246" cy="42" r="20" fill="url(#ihf-gold)" /><path d="M246 30l3.7 7.6 8.3 1.2-6 5.9 1.4 8.3-7.4-3.9-7.4 3.9 1.4-8.3-6-5.9 8.3-1.2z" fill="#fff" /></g>
      <g filter="url(#ihf-soft)"><rect x="28" y="116" width="38" height="38" rx="12" fill="#fff" /><circle cx="47" cy="135" r="11" fill="#218653" /><path d="M42 135l3.5 4 7-8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></g>
      <path d="M108 8l2.4 5.6 5.6 2.4-5.6 2.4L108 24l-2.4-5.6L100 16l5.6-2.4z" fill="#6D40CB" /><circle cx="196" cy="14" r="4" fill="#BCEBE4" /><circle cx="8" cy="112" r="3.5" fill="#F7D6A1" />
    </svg>
  );
}
