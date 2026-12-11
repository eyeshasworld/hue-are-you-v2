export const okHex = (h: string | undefined) =>
  /^#[0-9a-f]{6}$/i.test(h || "") ? (h as string).toLowerCase() : "#cccccc";

export function hsl(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

export function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
}

/** A paint-chip style code, like the brand codes printed on real chips. */
export function chipCode(hex: string) {
  const { h, s, l } = hsl(hex);
  const fam = s < 12 ? "NN" : ["RR", "YR", "YY", "GY", "GG", "BG", "BB", "RB", "RR"][Math.floor(((h + 20) % 360) / 45)];
  return `${String(Math.round(h / 3.6)).padStart(2, "0")}${fam} ${String(Math.round(l)).padStart(2, "0")}/${String(Math.round(s * 5.5)).padStart(3, "0")}`;
}

/** Text color printed on top of a chip. */
export const printColor = (hex: string) => (luminance(hex) > 0.36 ? "#00000099" : "#ffffffcc");
