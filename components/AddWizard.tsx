"use client";
import { useEffect, useRef, useState } from "react";
import { Chip } from "./Chip";
import Stepper from "./Stepper";
import { LIMITS, type Entry, type EntryInput } from "@/lib/types";
import { setPencilColor } from "@/lib/cursor";

const SWATCHES = ["#1f3a5f", "#2a4d8f", "#7fa7c9", "#cfe0e8", "#1f5a36", "#7c9a5e", "#d9d3a1", "#f3e57a", "#e8a33d", "#c8572b", "#c8212b", "#8a2a3b", "#f2c4c4", "#ff5fa2", "#6b4a8a", "#b9a7d6", "#e9dcc9", "#c8b6a6", "#7a5c45", "#5b6670", "#9fb0c4", "#2b2a28", "#f4f1ea"];

type Side = "love" | "hate";
type Step = { kind: "who" } | { kind: "color" | "name" | "why"; side: Side };
const STEPS: Step[] = [
  { kind: "who" },
  { kind: "color", side: "love" }, { kind: "name", side: "love" }, { kind: "why", side: "love" },
  { kind: "color", side: "hate" }, { kind: "name", side: "hate" }, { kind: "why", side: "hate" },
];

function ColorPicker({ hex, onChange }: { hex: string; onChange: (h: string) => void }) {
  const [text, setText] = useState(hex);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState(false);
  useEffect(() => setText(hex), [hex]);
  function load(file?: File) {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const cv = canvas.current!, k = Math.min(1, 480 / img.width);
      cv.width = img.width * k; cv.height = img.height * k;
      cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src); setPhoto(true);
    };
    img.src = URL.createObjectURL(file);
  }
  function pick(ev: React.MouseEvent<HTMLCanvasElement>) {
    const cv = canvas.current!, r = cv.getBoundingClientRect();
    const d = cv.getContext("2d")!.getImageData(Math.floor(((ev.clientX - r.left) * cv.width) / r.width), Math.floor(((ev.clientY - r.top) * cv.height) / r.height), 1, 1).data;
    onChange("#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join(""));
  }
  return (
    <div className="picker">
      <label className="bigchip">
        <Chip hex={hex} seed={0} label="Your color" />
        <input type="color" value={hex} onChange={(e) => onChange(e.target.value)} aria-label="Choose a color" />
        <span className="quiet">tap the chip to choose any color</span>
      </label>
      <div className="helpers">
        {SWATCHES.map((c) => <button type="button" key={c} className="s" style={{ background: c }} aria-label={`Use ${c}`} onClick={() => onChange(c)} />)}
      </div>
      <div className="quiet row">
        <input className="hex" value={text} maxLength={7} aria-label="Hex code" onChange={(e) => {
          let v = e.target.value.trim(); setText(v); if (!v.startsWith("#")) v = "#" + v;
          if (/^#[0-9a-f]{6}$/i.test(v)) onChange(v.toLowerCase());
        }} />
        <label className="link">or pick from a photo<input type="file" accept="image/*" hidden onChange={(e) => load(e.target.files?.[0])} /></label>
      </div>
      <canvas ref={canvas} className="photo" hidden={!photo} onClick={pick} aria-label="Tap the photo to pick a color from it" />
    </div>
  );
}

export default function AddWizard({ mine, onSave, onRemove, onCancel }: {
  mine: Entry | null;
  onSave: (input: EntryInput) => Promise<string | null>;
  onRemove: () => Promise<string | null>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<EntryInput>(() => mine
    ? { who: mine.who, love: { ...mine.love }, hate: { ...mine.hate } }
    : { who: "", love: { hex: "#2f5d8a", name: "", why: "" }, hate: { hex: "#c9b46a", name: "", why: "" } });
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<"fwd" | "rev">("fwd");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const step = STEPS[i];
  useEffect(() => { field.current?.focus(); }, [i]);
  // the pencil cursor takes on whichever color you're working with
  const activeHex = step.kind === "who" ? null : form[step.side].hex;
  useEffect(() => { if (activeHex) setPencilColor(activeHex); }, [activeHex]);

  const value = step.kind === "who" ? form.who : step.kind === "color" ? form[step.side].hex : form[step.side][step.kind];
  const set = (v: string) => {
    if (step.kind === "who") setForm({ ...form, who: v });
    else setForm({ ...form, [step.side]: { ...form[step.side], [step.kind === "color" ? "hex" : step.kind]: v } });
  };
  const last = i === STEPS.length - 1;

  async function next(ev: React.FormEvent) {
    ev.preventDefault();
    if (!value.trim()) return;
    if (!last) { setDir("fwd"); setI(i + 1); return; }
    setBusy(true); setErr("");
    const e = await onSave(form);
    setBusy(false);
    if (e) setErr(e);
  }

  const drawn = step.kind !== "who" && step.side === "love";
  const question =
    step.kind === "who" ? "First, what should we call you?" :
    step.kind === "color" ? (drawn ? "What color are you most drawn to right now?" : "And the color you're least drawn to right now?") :
    step.kind === "name" ? "What would you call it?" :
    drawn ? "Why this one?" : "Why not this one?";
  const hint =
    step.kind === "name" ? (drawn ? "like “the forests in madeira”" : "like “hospital corridor”") :
    step.kind === "why" ? "a sentence or two" : "";

  return (
    <form className={`screen ask ${dir}`} onSubmit={next} key={i}>
      <h2 className="q">{question}</h2>
      {hint && <p className="quiet">{hint}</p>}
      {step.kind === "color" ? (
        <ColorPicker hex={form[step.side].hex} onChange={set} />
      ) : (
        <>
          {step.kind !== "who" && <div className="mini"><Chip hex={form[step.side].hex} seed={1} label={form[step.side].name || "your color"} /></div>}
          {step.kind === "why"
            ? <textarea ref={field} className="handin" maxLength={LIMITS.why} value={value} onChange={(e) => set(e.target.value)} rows={3}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
            : <input ref={field} className="handin" maxLength={step.kind === "who" ? LIMITS.who : LIMITS.colorName} value={value} onChange={(e) => set(e.target.value)} />}
        </>
      )}
      {err && <p className="note err">{err}</p>}
      <Stepper at={i} n={STEPS.length}
        onBack={i > 0 ? () => { setDir("rev"); setI(i - 1); } : onCancel} backLabel={i > 0 ? "back" : "cancel"}
        onNext={() => {}} nextLabel={last ? (busy ? "adding…" : mine ? "save" : "add to the sheet") : "next"}
        nextDisabled={busy || !value.trim()} />
      {mine && i === 0 && <p className="quiet"><button type="button" className="link" disabled={busy} onClick={async () => { setBusy(true); const e = await onRemove(); setBusy(false); if (e) setErr(e); }}>remove my chips</button></p>}
    </form>
  );
}
