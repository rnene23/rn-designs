// Drawings for the Home demo (ProcessDemo.astro), using the Recova project as the example.
// discoverySvg(): the "Discovery" canvas: features & research, sitemap and user flow,
//   in a 540 × 349 box. Features & research are drawn like the wireframe (grey,
//   dashed, class "wf"); the sitemap and user flow keep the lime. Everything starts hidden; ProcessDemo's script animates it.
// wireframeSvg(): a low-fidelity wireframe traced over public/images/recova-dashboard.jpg
//   (2000 × 1292 px). A different final screen needs a new tracing.

export const LIME = "#caf402";
export const NODE_H = 18;
export const FEATURES = ["Overdue tracking", "Collection charts", "Review requests", "Cova AI replies", "Light & dark mode"];
const PRIORITY: [label: string, width: number][] = [["MUST", 20], ["MUST", 20], ["SHOULD", 27], ["SHOULD", 27], ["NICE", 18]];
// wireframe look: dashed grey outlines and grey fills
const DASH = 'stroke="currentColor" stroke-opacity=".45" stroke-dasharray="3 2.4"';
const GREY = 'fill="currentColor" fill-opacity=".45"';
const NOTES: [x: number, y: number, tag: string, line1: string, line2: string, tilt: number][] = [
  [14, 184, "GOAL", "Get paid", "faster", -2.5],
  [92, 184, "PAIN", "Manual", "follow-ups", 2.5],
];
// Sitemap: [page, centre x, child pages]; the top page sits at x 265.
export const SITEMAP: [string, number, string[]][] = [
  ["Customers", 211, ["Invoices", "Reviews", "Chasing"]],
  ["Inbox", 265, ["Messages", "Broadcast", "Cova AI"]],
  ["Settings", 319, ["Account", "Alerts"]],
];
export const ROOT_X = 265;
export const leafY = (j: number) => 130 + j * 26;
export const FLOW: [x: number, y: number, label: string][] = [
  [372, 60, "Opens dashboard"], [430, 108, "Spots overdue invoice"], [372, 156, "Sends a reminder"], [430, 204, "Gets paid"],
];

const T = (x: number, y: number, size: number, weight: number, text: string, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" font-family="Inter,sans-serif" ${extra}>${text}</text>`;
const hidden = 'style="transform-box:fill-box;transform-origin:center;opacity:0"';

export function discoverySvg() {
  const box = (x: number, y: number, w: number, label: string, lime: boolean, attr: string) =>
    `<g ${attr} ${hidden}><rect x="${x}" y="${y}" width="${w}" height="${NODE_H}" rx="5" style="fill:var(--card)" stroke="${lime ? LIME : "currentColor"}" stroke-opacity="${lime ? 1 : 0.32}"/>${T(x + 6, y + 11.6, 6, 600, label, 'fill="currentColor"')}</g>`;
  const link = (d: string, attr: string) =>
    `<path ${attr} d="${d}" stroke="${LIME}" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round" fill="none" style="opacity:0"/>`;
  const label = (x: number, text: string) => T(x, 35, 5.6, 700, text, 'fill="currentColor" fill-opacity=".45" letter-spacing=".8"');

  let s = `<svg class="map" viewBox="0 0 540 349" aria-hidden="true">
    <defs><pattern id="demo-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="currentColor" fill-opacity=".16"/></pattern>
    <marker id="demo-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L6 3 0 6Z" fill="${LIME}"/></marker></defs>
    <rect width="540" height="349" style="fill:var(--card)"/>
    <rect y="20" width="540" height="329" fill="url(#demo-dots)"/>
    <rect width="540" height="20" fill="currentColor" fill-opacity=".04"/>
    <path d="M0 20H540" stroke="currentColor" stroke-opacity=".1"/>
    <g fill="currentColor" fill-opacity=".25"><circle cx="11" cy="10" r="2.6"/><circle cx="19" cy="10" r="2.6"/><circle cx="27" cy="10" r="2.6"/></g>
    ${T(40, 12.6, 6.5, 600, "Recova · Discovery", 'fill="currentColor" fill-opacity=".6"')}
    <circle cx="498" cy="10" r="5" fill="${LIME}"/>${T(495.6, 12.3, 5.5, 700, "R", 'fill="#0a0b09"')}<circle cx="512" cy="10" r="5" fill="#8fa0ff"/><rect x="522" y="5.5" width="10" height="9" rx="2.5" fill="currentColor" fill-opacity=".15"/>
    <g data-all>
    ${label(11, "FEATURES &amp; RESEARCH")}${label(187, "SITEMAP")}${label(352, "USER FLOW")}
    <path d="M180 28V336M342 28V336" stroke="currentColor" stroke-opacity=".07"/>`;

  // features
  s += `<g class="wf" data-card ${hidden}>
    <rect x="14" y="42" width="152" height="132" rx="9" style="fill:var(--card)" ${DASH}/>
    <rect x="22" y="50" width="14" height="14" rx="4" fill="currentColor" fill-opacity=".16"/>
    <path d="M25.5 54.5h7M25.5 57h7M25.5 59.5h4.5" stroke="currentColor" stroke-opacity=".7" stroke-width="1" stroke-linecap="round"/>
    ${T(41, 59.6, 7.2, 700, "Features", 'fill="currentColor"')}
    <rect x="132" y="51" width="26" height="12" rx="6" fill="currentColor" fill-opacity=".08"/>
    <text data-count x="145" y="59.2" text-anchor="middle" font-size="6" font-weight="700" font-family="Inter,sans-serif" fill="currentColor">0/${FEATURES.length}</text>
    <path d="M22 70H158" stroke="currentColor" stroke-opacity=".1"/>
    <rect x="22" y="162" width="136" height="3" rx="1.5" fill="currentColor" fill-opacity=".1"/>
    <rect data-bar x="22" y="162" width="0" height="3" rx="1.5" ${GREY}/>
  </g>`;
  FEATURES.forEach((f, i) => {
    const y = 85 + i * 16, [pl, pw] = PRIORITY[i];
    s += `<g class="wf" data-feat="${i}" style="opacity:0">
      <rect x="22" y="${y - 6.5}" width="8" height="8" rx="2.2" stroke="currentColor" stroke-opacity=".35"/>
      <rect class="ckbg" x="22" y="${y - 6.5}" width="8" height="8" rx="2.2" ${GREY} opacity="0"/>
      <path class="ck" d="M24 ${y - 2.6}l1.7 1.8 3-3.4" style="stroke:var(--card)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
      ${T(35, y, 6.2, 500, f.replace("&", "&amp;"), 'fill="currentColor" fill-opacity=".9"')}
      <rect x="${158 - pw}" y="${y - 6.2}" width="${pw}" height="8" rx="4" fill="currentColor" fill-opacity=".12"/>
      <text x="${158 - pw / 2}" y="${y - 0.4}" text-anchor="middle" font-size="4.4" font-weight="800" letter-spacing=".3" font-family="Inter,sans-serif" fill="currentColor">${pl}</text>
    </g>`;
  });
  // research: two sticky notes and a persona
  NOTES.forEach(([x, y, tag, a, b, tilt], i) => {
    s += `<g class="float" style="animation-delay:-${i * 1.7}s"><g class="wf" data-note="${i}" ${hidden}><g transform="rotate(${tilt} ${x + 36} ${y + 26})">
      <rect x="${x}" y="${y}" width="72" height="52" rx="5" fill="currentColor" fill-opacity=".06" ${DASH}/>
      <rect x="${x + 26}" y="${y - 4}" width="20" height="8" rx="1.5" fill="currentColor" fill-opacity=".2"/>
      ${T(x + 8, y + 16, 4.8, 800, tag, 'fill="currentColor" letter-spacing=".7"')}
      ${T(x + 8, y + 28, 6.6, 700, a, 'fill="currentColor"')}${T(x + 8, y + 37.5, 6.6, 700, b, 'fill="currentColor"')}
    </g></g></g>`;
  });
  s += `<g class="wf" data-persona ${hidden}>
    <rect x="14" y="250" width="152" height="74" rx="9" style="fill:var(--card)" ${DASH}/>
    <circle cx="31" cy="267" r="9" ${GREY}/>${T(28.6, 269.6, 7, 800, "D", 'fill="#0a0b09"')}
    ${T(45, 265, 6.6, 700, "Dave, 41", 'fill="currentColor"')}
    ${T(45, 274, 5.2, 500, "Business owner · Persona 1", 'fill="currentColor" fill-opacity=".55"')}
    <clipPath id="demo-quote"><rect data-quote x="20" y="284" width="0" height="12"/></clipPath>
    <g clip-path="url(#demo-quote)">${T(22, 293, 6, 500, "“I just want to get paid on time.”", 'fill="currentColor" fill-opacity=".9" font-style="italic"')}</g>
    ${T(22, 314, 4.8, 700, "5 INTERVIEWS · 3 PERSONAS", 'fill="currentColor" fill-opacity=".45" letter-spacing=".4"')}
    ${[6, 10, 8, 13, 11].map((h, i) => `<rect data-ibar x="${128 + i * 6}" y="${316 - h}" width="4" height="${h}" rx="1" fill="currentColor" fill-opacity="${0.25 + i * 0.06}" style="transform-box:fill-box;transform-origin:bottom;transform:scaleY(0)"/>`).join("")}
  </g>`;

  // sitemap: curved lines first so the boxes sit on top
  SITEMAP.forEach(([, cx, pages], i) => {
    s += link(`M${ROOT_X} ${50 + NODE_H}C${ROOT_X} ${66 + NODE_H} ${cx} 80 ${cx} 96`, `data-l="${i}"`);
    pages.forEach((_, j) => {
      const y = leafY(j) + NODE_H / 2;
      s += link(`M${cx - 20} ${96 + NODE_H}V${y - 6}Q${cx - 20} ${y} ${cx - 14} ${y}`, `data-l="${i}-${j}"`);
    });
  });
  s += box(ROOT_X - 28, 50, 56, "Dashboard", true, 'data-n="root"');
  SITEMAP.forEach(([page, cx, pages], i) => {
    s += box(cx - 24, 96, 48, page, false, `data-n="${i}"`);
    pages.forEach((leaf, j) => { s += box(cx - 14, leafY(j), 44, leaf, false, `data-n="${i}-${j}"`); });
  });

  // user flow
  FLOW.forEach(([x, y], i) => {
    if (!i) return;
    const [px, py] = FLOW[i - 1];
    s += `<path data-fl="${i}" d="M${px + 50} ${py + 22}C${px + 50} ${py + 38} ${x + 50} ${y - 16} ${x + 50} ${y - 2}" stroke="${LIME}" stroke-opacity=".75" stroke-width="1.1" fill="none" marker-end="url(#demo-arrow)" style="opacity:0"/>`;
  });
  FLOW.forEach(([x, y, text], i) => {
    const end = i === FLOW.length - 1;
    s += `<g data-f="${i}" ${hidden}><rect x="${x}" y="${y}" width="100" height="22" rx="11" style="fill:var(--card)" stroke="${end ? LIME : "currentColor"}" stroke-opacity="${end ? 1 : 0.32}"/><circle cx="${x + 11}" cy="${y + 11}" r="3" fill="${end ? LIME : "currentColor"}" fill-opacity="${end ? 1 : 0.4}"/>${T(x + 19, y + 13.6, 6.2, 600, text, 'fill="currentColor"')}</g>`;
  });

  s += `<rect data-sel rx="6" stroke="${LIME}" stroke-dasharray="3 2" stroke-width="1" fill="none" opacity="0"/>
    </g>
    <g data-cursor><path d="M0 0L0 13.5 3.7 10.3 6.6 15.8 8.8 14.8 6 9.4 10.6 9.4Z" fill="${LIME}" stroke="#0a0b09" stroke-width=".8" stroke-linejoin="round"/><rect x="10" y="13" width="28" height="11" rx="5.5" fill="${LIME}"/>${T(14.5, 20.6, 6.2, 700, "Randy", 'fill="#0a0b09"')}</g>
  </svg>`;
  return s;
}

export function wireframeSvg() {
  type R = [number, number, number, number, number];
  const O: R[] = [], B: R[] = [], C: [number, number, number][] = [], L: string[] = [];
  const o = (x: number, y: number, w: number, h: number, r = 10) => O.push([x, y, w, h, r]);
  const b = (x: number, y: number, w: number, h = 12, r = 6) => B.push([x, y, w, h, r]);
  const c = (cx: number, cy: number, r: number) => C.push([cx, cy, r]);
  const l = (x1: number, y1: number, x2: number, y2: number) => L.push(`M${x1} ${y1}L${x2} ${y2}`);
  // sidebar
  o(46, 36, 40, 40, 10); b(96, 44, 112, 24, 6);
  o(24, 110, 208, 46, 10);
  [[134, 84], [186, 84], [238, 62], [290, 62], [414, 78], [466, 78], [518, 58], [641, 64], [693, 98]].forEach(([y, w]) => { o(40, y - 10, 20, 20, 4); b(74, y - 6, w); });
  b(39, 358, 118, 10, 5); b(39, 585, 68, 10, 5); l(24, 324, 232, 324); l(24, 551, 232, 551);
  o(24, 1156, 208, 46, 10); o(178, 1169, 38, 20, 10); b(39, 1173, 80); b(39, 1234, 56); c(203, 1240, 10);
  // header
  b(283, 34, 210, 26, 6); b(283, 72, 205, 10, 5);
  o(1481, 32, 300, 46, 12); c(1509, 55, 9); b(1541, 49, 62);
  o(1797, 32, 46, 46, 12); o(1857, 32, 46, 46, 12); c(1944, 55, 25);
  o(256, 110, 1718, 1200, 28);
  // stat cards
  [283, 571, 860, 1149].forEach((x, i) => { o(x, 139, 260, 138, 14); b(x + 18, 161, 120); b(x + 18, 198, 110, 28); b(x + 18, 246, 140, 10, 5); if (i < 2) o(x + 186, 153, 58, 26, 13); c(x + 237, 251, 5); });
  // reviews
  o(1438, 139, 508, 366, 14); b(1461, 162, 204, 14, 7); o(1811, 151, 112, 36, 8);
  l(1438, 200, 1946, 200); l(1438, 352, 1946, 352); l(1607, 200, 1607, 505); l(1777, 200, 1777, 505);
  [255, 397].forEach((y) => [1521, 1692, 1862].forEach((x) => { b(x - 18, y - 13, 36, 26, 5); b(x - 50, y + 28, 100, 10, 5); b(x - 30, y + 46, 60, 10, 5); }));
  // feedback
  o(1438, 533, 508, 266, 14); b(1461, 563, 296, 16, 8); o(1845, 556, 32, 32, 8); o(1891, 556, 32, 32, 8);
  o(1461, 602, 462, 6, 3); b(1461, 602, 240, 6, 3); b(1461, 628, 446); b(1461, 650, 330); b(1461, 697, 130, 10, 5);
  [1822, 1845, 1868, 1891, 1914].forEach((x) => c(x, 701, 7)); o(1461, 729, 114, 46, 10); o(1595, 729, 328, 46, 10);
  // overdue statistics
  o(283, 306, 408, 492, 14); b(305, 340, 166, 16, 8); o(583, 329, 86, 36, 8);
  c(488, 533, 133); c(488, 533, 96); b(440, 510, 88, 36, 6); b(451, 563, 74, 10, 5);
  [692, 730, 768].forEach((y) => { b(306, y - 5, 10, 10, 2); b(324, y - 6, 80); b(638, y - 6, 32); });
  l(305, 711, 668, 711); l(305, 749, 668, 749);
  // collection performance
  o(720, 306, 690, 492, 14); b(743, 340, 212, 16, 8); o(1074, 329, 212, 36, 8); o(1301, 329, 86, 36, 8);
  [398, 457, 515, 574, 632, 691].forEach((y) => { b(746, y - 6, 32, 10, 5); l(800, y, 1385, y); });
  [[816, 457], [866, 518], [914, 488], [965, 488], [1015, 425], [1066, 457], [1118, 398], [1165, 457], [1213, 604]].forEach(([x, top]) => o(x - 7, top, 14, 696 - top, 3));
  [814, 864, 913, 963, 1013, 1063, 1112, 1162, 1212, 1261, 1311, 1361].forEach((x) => b(x - 12, 718, 24, 10, 5));
  [[843, 58], [946, 142], [1133, 144]].forEach(([x, w]) => { c(x, 767, 5); b(x + 12, 761, w, 10, 5); });
  // customers table
  o(283, 826, 1663, 500, 14); b(305, 864, 222, 18, 9); o(1451, 852, 472, 44, 10); o(1458, 856, 96, 36, 8);
  [[1578, 90], [1707, 86], [1830, 74]].forEach(([x, w]) => b(x, 868, w));
  o(305, 915, 1618, 40, 8); [[315, 70], [477, 62], [741, 90], [937, 28], [1076, 92], [1238, 94], [1539, 66]].forEach(([x, w]) => b(x, 930, w, 10, 5));
  const widths = [[136, 90, 138, 190, 260], [128, 100, 54, 256, 322], [118, 138, 52, 170, 286], [120, 212, 48, 190, 178], [111, 200, 36, 184, 204]];
  [984, 1040, 1095, 1151, 1206].forEach((y, i) => {
    const [a, co, out, last, next] = widths[i];
    b(315, y - 7, a, 14, 7); b(477, y - 7, co, 14, 7); b(736, y - 7, out, 14, 7); o(933, y - 13, 86, 26, 6); b(1071, y - 7, 56, 14, 7);
    b(1234, y - 7, last, 14, 7); b(1535, y - 7, next, 14, 7); o(1882, y - 16, 32, 32, 8); l(305, y + 28, 1923, y + 28);
  });
  o(305, 1252, 138, 40, 8); o(1771, 1252, 40, 40, 8); o(1826, 1252, 40, 40, 8); o(1882, 1252, 40, 40, 8);
  return `<svg viewBox="0 0 2000 1292" fill="none" aria-hidden="true">
    <rect width="2000" height="1292" style="fill:var(--card)"/>
    <g stroke="currentColor" stroke-opacity=".45" stroke-width="2" stroke-dasharray="10 8">
      ${O.map(([x, y, w, h, r]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join("")}
      ${C.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}
      <path d="${L.join("")}"/>
    </g>
    <g fill="currentColor" fill-opacity=".2">${B.map(([x, y, w, h, r]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join("")}</g>
  </svg>`;
}
