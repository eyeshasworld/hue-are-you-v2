import { chipCode, okHex } from "./color";
import type { Entry, Story } from "./types";

export type Size = "post" | "story" | "square";
const SIZES: Record<Size, [number, number]> = { post: [1080, 1350], story: [1080, 1920], square: [1080, 1080] };
const INK = "#3a3936", SOFT = "#8b8882";

function fonts() {
  const css = getComputedStyle(document.documentElement);
  return {
    pen: css.getPropertyValue("--font-display").trim() || "serif",
    hand: css.getPropertyValue("--font-hand").trim() || "cursive",
    print: css.getPropertyValue("--font-print").trim() || "sans-serif",
  };
}

function wrap(x: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = [];
  let cur = "";
  for (const w of text.split(/\s+/)) {
    const t = cur ? cur + " " + w : w;
    if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

async function canvas(size: Size) {
  await document.fonts.ready;
  const [W, H] = SIZES[size];
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const x = cv.getContext("2d")!;
  const f = fonts();
  x.fillStyle = "#faf9f6"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#b5b2ab"; x.font = `22px ${f.pen}`; x.textAlign = "right";
  x.fillText(`hue are you · ${location.host}`, W - 60, H - 36);
  x.textAlign = "left";
  return { cv, x, W, H, f };
}

function head(x: CanvasRenderingContext2D, pen: string, title: string, sub: string, y: number) {
  x.fillStyle = INK; x.font = `300 64px ${pen}`; x.fillText(title.toLowerCase(), 80, y);
  x.fillStyle = SOFT; x.font = `300 32px ${pen}`; x.fillText(sub.toLowerCase(), 82, y + 48);
}

/** A paint sample card: card stock with a soft shadow, the color, a punched hole and a label strip. */
function paintCard(x: CanvasRenderingContext2D, f: { print: string }, cx: number, cy: number, w: number, h: number, hex: string, name: string, rot: number) {
  x.save();
  x.translate(cx + w / 2, cy + h / 2); x.rotate((rot * Math.PI) / 180); x.translate(-w / 2, -h / 2);
  x.shadowColor = "rgba(60,50,40,.32)"; x.shadowBlur = 18; x.shadowOffsetY = 8;
  x.fillStyle = "#fcfbf7"; x.fillRect(0, 0, w, h);
  x.shadowColor = "transparent";
  const p = w * 0.055, sh = h * 0.66;
  x.fillStyle = hex; x.fillRect(p, p, w - 2 * p, sh);
  const r = Math.min(w * 0.045, 9);
  x.fillStyle = "#faf8f3"; x.beginPath(); x.arc(w / 2, p + sh * 0.13, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 1; x.stroke();
  const ly = p + sh, lh = h - ly;
  x.fillStyle = "#2f2e2b"; x.font = `600 ${Math.round(w * 0.055)}px ${f.print}`;
  let n = name.toUpperCase();
  while (x.measureText(n).width > w - 2 * p && n.length > 3) n = n.slice(0, -2) + "…";
  x.fillText(n, p, ly + lh * 0.48);
  x.fillStyle = "#8d8a83"; x.font = `600 ${Math.round(w * 0.045)}px ${f.print}`;
  x.fillText(`${chipCode(hex)} · ${hex.toUpperCase()}`, p, ly + lh * 0.78);
  x.restore();
}

const toBlob = (cv: HTMLCanvasElement) => new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("export failed"))), "image/png"));

export async function sheetImage(o: { side: "love" | "hate"; entries: Entry[]; groupName: string; story: Story | null; size: Size; names: boolean }) {
  const { cv, x, W, H, f } = await canvas(o.size);
  const y0 = H > 1500 ? 200 : 120;
  head(x, f.pen, o.side === "love" ? "drawn to" : "pushed away by", `${o.groupName}, right now`, y0);
  const list = o.entries.slice(0, 12), n = list.length;
  const cols = n > 6 || (H < 1200 && n > 4) ? 3 : 2, rows = Math.max(1, Math.ceil(n / cols));
  const gap = 60, top = y0 + 120, bottom = H - (o.story ? 150 : 100);
  const cw = (W - 160 - (cols - 1) * gap) / cols, rowH = (bottom - top) / rows, fs = cols > 2 ? 26 : 34;
  const ch = Math.min(cw / 1.12, rowH - fs * (o.names ? 3.6 : 2.8));
  list.forEach((e, i) => {
    const c = e[o.side], hex = okHex(c.hex), cx = 80 + (i % cols) * (cw + gap), cy = top + Math.floor(i / cols) * rowH;
    paintCard(x, f, cx, cy, cw, ch, hex, c.name, (((i * 37) % 7) - 3) * 0.45);
    const hs = fs * 1.3;
    x.fillStyle = INK; x.font = `${hs}px ${f.hand}`;
    const ls = wrap(x, c.name, cw).slice(0, 2);
    ls.forEach((ln, j) => x.fillText(ln, cx, cy + ch + hs + 10 + j * hs * 1.05));
    if (o.names) { x.fillStyle = SOFT; x.font = `${fs * 0.95}px ${f.hand}`; x.fillText(e.who, cx, cy + ch + hs + 18 + ls.length * hs * 1.05); }
  });
  if (o.story) { x.fillStyle = INK; x.font = `34px ${f.pen}`; x.fillText(`our color identity: ${o.story.identity}`.toLowerCase(), 80, H - 90); }
  return toBlob(cv);
}

export async function chartImage(o: { story: Story; entries: Entry[]; groupName: string; size: Size; names: boolean }) {
  const { cv, x, W, H, f } = await canvas(o.size);
  const s = o.story, { x: ax, y: ay } = s.axes;
  const byName = (n: string) => o.entries.find((e) => e.who.toLowerCase() === n.toLowerCase());
  const y0 = H > 1500 ? 200 : 110;
  head(x, f.pen, s.identity, `${o.groupName} · where we each sit`, y0);
  const L = 130, S = Math.min(W - 200, H - y0 - 260), T = y0 + 140 + Math.max(0, (H - y0 - 260 - S) / 2 - 40), c = S / 3;
  x.fillStyle = SOFT; x.font = `24px ${f.pen}`; x.textAlign = "center";
  [ax.a, ax.b, ax.c].forEach((t, i) => x.fillText(t.toLowerCase(), L + c * i + c / 2, T - 18));
  [ay.a, ay.b, ay.c].forEach((t, i) => { x.save(); x.translate(L - 22, T + c * i + c / 2); x.rotate(-Math.PI / 2); x.fillText(t.toLowerCase(), 0, 0); x.restore(); });
  x.strokeStyle = INK; x.lineWidth = 2.5; x.lineCap = "round";
  for (let i = 0; i <= 3; i++) {
    x.beginPath(); x.moveTo(L + c * i + (i % 2), T - 1); x.lineTo(L + c * i - (i % 2), T + S + 1); x.stroke();
    x.beginPath(); x.moveTo(L - 1, T + c * i); x.lineTo(L + S + 1, T + c * i + (i % 2)); x.stroke();
  }
  const fs = S < 800 ? 22 : 26;
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    const cx = L + c * q, cy = T + c * r;
    x.fillStyle = INK; x.font = `${fs}px ${f.pen}`; x.textAlign = "center";
    wrap(x, (s.cells[r * 3 + q] || "").toLowerCase(), c - 24).slice(0, 2).forEach((ln, j) => x.fillText(ln, cx + c / 2, cy + fs + 12 + j * fs));
    x.textAlign = "left";
    s.people.filter((p) => p.row === r && p.col === q).slice(0, 5).forEach((p, j) => {
      const e = byName(p.name), py = cy + fs * 3 + 18 + j * (fs + 8);
      if (e) { x.fillStyle = okHex(e.love.hex); x.fillRect(cx + 20, py - fs + 2, 14, fs); x.fillStyle = okHex(e.hate.hex); x.fillRect(cx + 36, py - fs + 2, 14, fs); }
      if (o.names) { x.fillStyle = INK; x.font = `${fs * 1.25}px ${f.hand}`; x.fillText(p.name, cx + 60, py); }
    });
  }
  x.fillStyle = SOFT; x.font = `24px ${f.pen}`; x.textAlign = "center";
  x.fillText(`across: ${ax.name}  ·  down: ${ay.name}`.toLowerCase(), L + S / 2, T + S + 46);
  return toBlob(cv);
}

/** Share sheet on phones that support sharing files, otherwise a normal download. */
export async function saveImage(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; }
    catch (e) { if ((e as DOMException).name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
