import type { ReactNode } from "react";

// Flaggen als Zeichnung im Format 30 × 20. Kein Emoji: Windows zeigt dort nur Buchstaben („DE“).

const bands = (colors: string[], vertical?: boolean) => colors.map((color, i) => vertical
  ? <rect key={i} x={(30 / colors.length) * i} width={30 / colors.length + 0.2} height="20" fill={color} />
  : <rect key={i} y={(20 / colors.length) * i} width="30" height={20 / colors.length + 0.2} fill={color} />);

export const star = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i) => {
  const [radius, angle] = [i % 2 ? r * 0.4 : r, (Math.PI / 5) * i - Math.PI / 2];
  return `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`;
}).join(" ");
const stars = (points: [number, number][], r: number) => points.map(([x, y]) => <polygon key={`${x}-${y}`} fill="#fff" points={star(x, y, r)} />);

const field = (color: string) => <rect width="30" height="20" fill={color} />;
/** Skandinavisches Kreuz */
const nordic = (width: number, color: string) => <path stroke={color} strokeWidth={width} d="M0 10h30M11 0v20" />;
const cross = (width: number, color: string) => <path stroke={color} strokeWidth={width} d="M0 10h30M15 0v20" />;

export const COUNTRY_FLAGS: Record<string, ReactNode> = {
  at: bands(["#c8102e", "#fff", "#c8102e"]),
  ba: <>{field("#002395")}<path fill="#fecb00" d="M10 0h17v20z" />{stars([[8.300, 1.500], [11.300, 5], [14.300, 8.500], [17.300, 12], [20.300, 15.500]], 1.6)}</>,
  be: bands(["#111", "#fdda24", "#ef3340"], true),
  ch: <>{field("#da291c")}<path stroke="#fff" strokeWidth="4" d="M9 10h12M15 4v12" /></>,
  cz: <>{bands(["#fff", "#d7141a"])}<path fill="#11457e" d="M0 0l15 10L0 20z" /></>,
  de: bands(["#111", "#d00", "#ffce00"]),
  dk: <>{field("#c8102e")}{nordic(3, "#fff")}</>,
  england: <>{field("#fff")}{cross(4.4, "#ce1124")}</>,
  es: <>{field("#c60b1e")}<rect y="5" width="30" height="10" fill="#ffc400" /></>,
  fr: bands(["#0055a4", "#fff", "#ef4135"], true),
  ge: <>{field("#fff")}{cross(3.6, "#da291c")}<path stroke="#da291c" strokeWidth="1.300" d="M6.500 4.500h4M8.500 2.500v4M19.500 4.500h4M21.500 2.500v4M6.500 15.500h4M8.500 13.500v4M19.500 15.500h4M21.500 13.500v4" /></>,
  gr: <>{bands(["#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf"])}<rect width="11.100" height="11.100" fill="#0d5eaf" /><path stroke="#fff" strokeWidth="2.200" d="M0 5.550h11.100M5.550 0v11.100" /></>,
  hr: <>{bands(["#e00", "#fff", "#171796"])}<rect x="11.500" y="5" width="7" height="8" fill="#e00" />{Array.from({ length: 25 }, (_, i) => i % 2 ? <rect key={i} x={11.5 + (i % 5) * 1.4} y={5 + Math.floor(i / 5) * 1.6} width="1.400" height="1.600" fill="#fff" /> : null)}</>,
  hu: bands(["#ce2939", "#fff", "#477050"]),
  ie: bands(["#169b62", "#fff", "#ff883e"], true),
  il: <>{field("#fff")}<path stroke="#0038b8" strokeWidth="2.400" d="M0 3.700h30M0 16.300h30" /><path fill="none" stroke="#0038b8" strokeWidth="0.900" d="M15 6.200l3.300 5.700h-6.600zM15 13.800l3.300-5.700h-6.600z" /></>,
  it: bands(["#008c45", "#fff", "#cd212a"], true),
  mk: <>{field("#d20000")}<path stroke="#ffe600" strokeWidth="2.400" d="M0 0l30 20M30 0L0 20M15 0v20M0 10h30" /><circle cx="15" cy="10" r="3.600" fill="#ffe600" stroke="#d20000" /></>,
  nl: bands(["#ae1c28", "#fff", "#21468b"]),
  no: <>{field("#ba0c2f")}{nordic(5, "#fff")}{nordic(2.4, "#00205b")}</>,
  northern_ireland: <>{field("#fff")}{cross(4, "#ce1124")}<path fill="#fff" stroke="#ce1124" strokeWidth="0.500" d="M15 5l1.450 2.500h2.900L17.900 10l1.450 2.500h-2.900L15 15l-1.450-2.500h-2.900L12.100 10l-1.450-2.500h2.900z" /></>,
  pl: bands(["#fff", "#dc143c"]),
  pt: <><rect width="30" height="20" fill="#da291c" /><rect width="12" height="20" fill="#046a38" /><circle cx="12" cy="10" r="4" fill="#ffe900" /><circle cx="12" cy="10" r="2" fill="#da291c" /></>,
  ro: bands(["#002b7f", "#fcd116", "#ce1126"], true),
  rs: <>{bands(["#c6363c", "#0c4076", "#fff"])}<path fill="#c6363c" stroke="#fff" strokeWidth="0.700" d="M8.500 4.500h6v5.200c0 2.300-1.500 3.700-3 4.600-1.500-.9-3-2.300-3-4.600z" /><path stroke="#fff" d="M11.500 6v6M9.700 8.700h3.600" /></>,
  scotland: <>{field("#005eb8")}<path stroke="#fff" strokeWidth="3.400" d="M0 0l30 20M30 0L0 20" /></>,
  se: <>{field("#006aa7")}{nordic(3.6, "#fecc02")}</>,
  si: <>{bands(["#fff", "#005da4", "#ed1c24"])}<path fill="#005da4" stroke="#ed1c24" strokeWidth="0.700" d="M8 4h5.500v4.500c0 2-1.300 3.200-2.750 4C9.300 11.700 8 10.500 8 8.500z" /><path fill="#fff" d="M8.600 9.600l1.200-1.800.950 1 .950-1 1.200 1.800-2.150 1.900z" /></>,
  tr: <>{field("#e30a17")}<circle cx="11" cy="10" r="5" fill="#fff" /><circle cx="12.400" cy="10" r="4" fill="#e30a17" /><polygon fill="#fff" points={star(18, 10, 2.6)} /></>,
  ua: bands(["#0057b7", "#ffd700"]),
  us: <>{bands(["#b22234", "#fff", "#b22234", "#fff", "#b22234", "#fff", "#b22234"])}<rect width="13" height="11.400" fill="#3c3b6e" />{[[3, 3], [6.5, 3], [10, 3], [4.7, 5.7], [8.3, 5.7], [3, 8.4], [6.5, 8.4], [10, 8.4]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.800" fill="#fff" />)}</>,
  sa: <>{field("#006c35")}<path stroke="#fff" strokeWidth="1.400" strokeLinecap="round" fill="none" d="M8 14h13.500M8 7.500c1.500 2 3 2 4.200 0 1 2 2.600 2 3.800 0 1 2 2.600 2 3.800 0 .6 1.200 1.400 1.600 2.200 1.200" /></>,
  wales: <>{bands(["#fff", "#00b140"])}<path fill="#c8102e" d="M6.500 9.300l2.200-1.700 1.500.3.8-1.200 1.200 1.400 1.300.2 1.200-3.100 2.700-1.500-.5 2 2.500-.4-1.400 1.900 1.900.5-1.700 1 1.900 1.300 2.300-.5 1-1.600-.8-.8 2.400.2-.2 1.600-1.500 1.900-1.900.7.9 2.300-1.200.7-.8-1.700-1.600-.6-2.700.4-.4 1.600.5 1h-1.700l-.4-2-1.600-.8-1.200 1.300-1.600.2.4-1 1.100-.6-.1-1.300-1.400-.8-1.700.7z" /></>,
  xk: <>{field("#244aa5")}<path fill="#d0a650" d="M14.500 7l2 1.200 2.300 1.300-.6 2.200-2 .8-1.300 2.800-1.500-1.700-2-1.300 1-2.200z" />{stars([[9.500, 5.200], [11.600, 4.200], [13.900, 3.600], [16.200, 3.600], [18.500, 4.200], [20.600, 5.200]], 1.1)}</>,
};
