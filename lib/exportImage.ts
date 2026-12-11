import { okHex, printColor } from "./color";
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
  x.fillText(`HUE ARE YOU · ${location.host.toUpperCase()}`, W - 60, H - 36);
  x.textAlign = "left";
  return { cv, x, W, H, f };
}

function head(x: CanvasRenderingContext2D, pen: string, title: string, sub: string, y: number) {
  x.fillStyle = INK; x.font = `300 60px ${pen}`; x.fillText(title.toUpperCase(), 80, y);
  x.fillStyle = SOFT; x.font = `32px ${pen}`; x.fillText(sub.toUpperCase(), 82, y + 48);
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
  const ch = Math.min(cw / 1.5, rowH - fs * (o.names ? 3.4 : 2.6));
  list.forEach((e, i) => {
    const c = e[o.side], hex = okHex(c.hex), cx = 80 + (i % cols) * (cw + gap), cy = top + Math.floor(i / cols) * rowH;
    x.fillStyle = "#00000012"; x.fillRect(cx + 1, cy + 2, cw, ch);
    x.fillStyle = hex; x.fillRect(cx, cy, cw, ch);
    x.fillStyle = printColor(hex); x.font = `600 ${cols > 2 ? 12 : 15}px ${f.print}`;
    x.fillText(hex.toUpperCase(), cx + cw * 0.07, cy + ch * 0.92);
    const hs = fs * 1.3;
    x.fillStyle = INK; x.font = `${hs}px ${f.hand}`;
    const ls = wrap(x, c.name, cw).slice(0, 2);
    ls.forEach((ln, j) => x.fillText(ln, cx, cy + ch + hs + 10 + j * hs * 1.05));
    if (o.names) { x.fillStyle = SOFT; x.font = `${fs * 0.95}px ${f.hand}`; x.fillText(e.who, cx, cy + ch + hs + 18 + ls.length * hs * 1.05); }
  });
  if (o.story) { x.fillStyle = INK; x.font = `34px ${f.pen}`; x.fillText(`our color identity: ${o.story.identity}`.toUpperCase(), 80, H - 90); }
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
  [ax.a, ax.b, ax.c].forEach((t, i) => x.fillText(t.toUpperCase(), L + c * i + c / 2, T - 18));
  [ay.a, ay.b, ay.c].forEach((t, i) => { x.save(); x.translate(L - 22, T + c * i + c / 2); x.rotate(-Math.PI / 2); x.fillText(t.toUpperCase(), 0, 0); x.restore(); });
  x.strokeStyle = INK; x.lineWidth = 2.5; x.lineCap = "round";
  for (let i = 0; i <= 3; i++) {
    x.beginPath(); x.moveTo(L + c * i + (i % 2), T - 1); x.lineTo(L + c * i - (i % 2), T + S + 1); x.stroke();
    x.beginPath(); x.moveTo(L - 1, T + c * i); x.lineTo(L + S + 1, T + c * i + (i % 2)); x.stroke();
  }
  const fs = S < 800 ? 22 : 26;
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    const cx = L + c * q, cy = T + c * r;
    x.fillStyle = INK; x.font = `${fs}px ${f.pen}`; x.textAlign = "center";
    wrap(x, (s.cells[r * 3 + q] || "").toUpperCase(), c - 24).slice(0, 2).forEach((ln, j) => x.fillText(ln, cx + c / 2, cy + fs + 12 + j * fs));
    x.textAlign = "left";
    s.people.filter((p) => p.row === r && p.col === q).slice(0, 5).forEach((p, j) => {
      const e = byName(p.name), py = cy + fs * 3 + 18 + j * (fs + 8);
      if (e) { x.fillStyle = okHex(e.love.hex); x.fillRect(cx + 20, py - fs + 2, 14, fs); x.fillStyle = okHex(e.hate.hex); x.fillRect(cx + 36, py - fs + 2, 14, fs); }
      if (o.names) { x.fillStyle = INK; x.font = `${fs * 1.25}px ${f.hand}`; x.fillText(p.name, cx + 60, py); }
    });
  }
  x.fillStyle = SOFT; x.font = `24px ${f.pen}`; x.textAlign = "center";
  x.fillText(`ACROSS: ${ax.name}  ·  DOWN: ${ay.name}`.toUpperCase(), L + S / 2, T + S + 46);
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
