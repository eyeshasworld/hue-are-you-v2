/** The cursor is a little hand-drawn pencil, its body filled with the color you've picked. */
const DEFAULT = "#d9d3c4";

function pencil(hex: string) {
  // 32x32, tip at the bottom left (hotspot 2,30)
  // drawn like the rest of the site: loose wobbly pencil lines, color laid in a little outside them
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>
<path d='M9.6 27.6 L26.9 10.6 C28 9.3 27.8 7.4 26.5 6.2 C25.2 5 23.3 4.9 22.1 6.2 L4.8 23.4 Z' fill='${hex}' transform='translate(.7 -.5)'/>
<g fill='none' stroke='%233a3936' stroke-linecap='round' stroke-linejoin='round'>
<path d='M5.2 23.3 Q13.4 15.4 22.3 5.8' stroke-width='1.25'/>
<path d='M9.1 27.4 Q17.8 18.6 26.6 10.3' stroke-width='1.25'/>
<path d='M22.1 5.9 Q24.8 4.2 26.7 6.3 Q28.4 8.4 26.5 10.5' stroke-width='1.2'/>
<path d='M4.9 23.1 Q3.6 26.3 2.3 29.7 Q5.6 28.5 9.3 27.5' stroke-width='1.2'/>
<path d='M3.3 26.9 Q2.6 28.6 2.3 29.7 Q3.9 29.1 5.2 28.7' stroke-width='1.6'/>
<path d='M19.6 8.4 Q21.9 10.5 24.1 12.7' stroke-width='.9'/>
<path d='M5.6 22.9 Q7.2 25.4 9.2 27.3' stroke-width='.8'/>
<path d='M10.5 22.3 L12.4 20.6 M13.6 19.4 L15.9 17.2 M17.1 15.9 L19.2 13.9' stroke-width='.6' stroke-opacity='.45'/>
</g>
</svg>`;
  return `url("data:image/svg+xml,${svg.replace(/\n/g, "").replace(/#/g, "%23")}") 2 30`;
}

export function setPencilColor(hex?: string | null) {
  if (typeof document === "undefined") return;
  const c = hex && /^#[0-9a-f]{6}$/i.test(hex) ? hex : DEFAULT;
  document.documentElement.style.setProperty("--pencil", `${pencil(c)}, auto`);
  document.documentElement.style.setProperty("--pencil-click", `${pencil(c)}, pointer`);
  try { localStorage.setItem("hue-pencil", c); } catch {}
}

export function restorePencil() {
  let c: string | null = null;
  try { c = localStorage.getItem("hue-pencil"); } catch {}
  setPencilColor(c);
}
