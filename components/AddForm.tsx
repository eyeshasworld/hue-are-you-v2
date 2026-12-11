"use client";
import { useEffect, useRef, useState } from "react";
import { LIMITS, type Entry, type EntryInput } from "@/lib/types";

const SWATCHES = ["#1f3a5f", "#2a4d8f", "#7fa7c9", "#cfe0e8", "#1f5a36", "#7c9a5e", "#d9d3a1", "#f3e57a", "#e8a33d", "#c8572b", "#c8212b", "#8a2a3b", "#f2c4c4", "#ff5fa2", "#6b4a8a", "#b9a7d6", "#e9dcc9", "#c8b6a6", "#7a5c45", "#5b6670", "#9fb0c4", "#2b2a28", "#f4f1ea"];

type Pick = { hex: string; name: string; why: string };

function ColorField({ title, whyLabel, namePlaceholder, value, onChange }: {
  title: string; whyLabel: string; namePlaceholder: string; value: Pick; onChange: (p: Pick) => void;
}) {
  const [hexText, setHexText] = useState(value.hex);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hasPhoto, setHasPhoto] = useState(false);
  useEffect(() => setHexText(value.hex), [value.hex]);
  const id = title.replace(/\W+/g, "");

  function loadPhoto(file: File | undefined) {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const cv = canvas.current!, k = Math.min(1, 520 / img.width);
      cv.width = img.width * k; cv.height = img.height * k;
      cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src);
      setHasPhoto(true);
    };
    img.src = URL.createObjectURL(file);
  }
  function pickFromPhoto(ev: React.MouseEvent<HTMLCanvasElement>) {
    const cv = canvas.current!, r = cv.getBoundingClientRect();
    const d = cv.getContext("2d")!.getImageData(
      Math.floor(((ev.clientX - r.left) * cv.width) / r.width),
      Math.floor(((ev.clientY - r.top) * cv.height) / r.height), 1, 1).data;
    onChange({ ...value, hex: "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("") });
  }

  return (
    <fieldset>
      <h3>{title}</h3>
      <div className="pick">
        <input type="color" value={value.hex} aria-label={`Pick ${title.toLowerCase()}`} onChange={(e) => onChange({ ...value, hex: e.target.value })} />
        <input type="text" value={hexText} maxLength={7} aria-label="Hex code" onChange={(e) => {
          let v = e.target.value.trim(); setHexText(v);
          if (!v.startsWith("#")) v = "#" + v;
          if (/^#[0-9a-f]{6}$/i.test(v)) onChange({ ...value, hex: v.toLowerCase() });
        }} />
      </div>
      <div className="helpers">
        {SWATCHES.map((c) => <button type="button" key={c} className="s" style={{ background: c }} aria-label={`Use ${c}`} onClick={() => onChange({ ...value, hex: c })} />)}
        <label className="photo-btn">from a photo<input type="file" accept="image/*" hidden onChange={(e) => loadPhoto(e.target.files?.[0])} /></label>
      </div>
      <canvas ref={canvas} className="photo" hidden={!hasPhoto} onClick={pickFromPhoto} aria-label="Tap the photo to pick a color from it" />
      {hasPhoto && <p className="note">Tap the photo to pick a color from it.</p>}
      <label htmlFor={id + "n"}>Call it</label>
      <input className="handin" id={id + "n"} maxLength={LIMITS.colorName} placeholder={namePlaceholder} required value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} />
      <label htmlFor={id + "w"}>{whyLabel}</label>
      <textarea className="handin" id={id + "w"} maxLength={LIMITS.why} required value={value.why} onChange={(e) => onChange({ ...value, why: e.target.value })} />
    </fieldset>
  );
}

export default function AddForm({ mine, onSave, onRemove }: {
  mine: Entry | null;
  onSave: (input: EntryInput) => Promise<string | null>;
  onRemove: () => Promise<string | null>;
}) {
  const blank = { who: "", love: { hex: "#2f5d8a", name: "", why: "" }, hate: { hex: "#c9b46a", name: "", why: "" } };
  const [form, setForm] = useState<EntryInput>(blank);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; err?: boolean } | null>(null);
  const loadedFor = useRef<string | null>(null);

  useEffect(() => {
    if (mine && loadedFor.current !== mine.id) {
      loadedFor.current = mine.id;
      setForm({ who: mine.who, love: { ...mine.love }, hate: { ...mine.hate } });
    }
  }, [mine]);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true);
    const err = await onSave(form);
    setBusy(false);
    setNote(err ? { text: err, err: true } : { text: "On the sheet. Tap your chips to check the backs." });
  }
  async function remove() {
    setBusy(true);
    const err = await onRemove();
    setBusy(false);
    if (err) setNote({ text: err, err: true });
    else { loadedFor.current = null; setForm(blank); setNote({ text: "Your chips were removed." }); }
  }

  return (
    <form onSubmit={submit}>
      <h2>{mine ? "Change your chips" : "Add your two chips"}</h2>
      <label htmlFor="who">Your name</label>
      <input className="handin" id="who" maxLength={LIMITS.who} required style={{ maxWidth: 340 }} value={form.who} onChange={(e) => setForm({ ...form, who: e.target.value })} />
      <div className="pair">
        <ColorField title="The one I'm drawn to" whyLabel="Why this one?" namePlaceholder="the forests in madeira" value={form.love} onChange={(love) => setForm({ ...form, love })} />
        <ColorField title="The one I'm least drawn to" whyLabel="Why not?" namePlaceholder="hospital corridor" value={form.hate} onChange={(hate) => setForm({ ...form, hate })} />
      </div>
      <div style={{ marginTop: 22 }}>
        <button disabled={busy}>{mine ? "Update my chips" : "Add to the sheet"}</button>
        {mine && <button type="button" disabled={busy} onClick={remove}>Remove mine</button>}
      </div>
      {note && <p className={`note${note.err ? " err" : ""}`}>{note.text}</p>}
    </form>
  );
}
