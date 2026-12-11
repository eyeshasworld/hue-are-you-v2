"use client";
import { useState } from "react";
import { chipCode, okHex, printColor } from "@/lib/color";
import type { Entry } from "@/lib/types";

type Side = "love" | "hate";

function Chip({ e, side, i, flipped, onFlip }: { e: Entry; side: Side; i: number; flipped: boolean; onFlip: () => void }) {
  const c = e[side], hex = okHex(c.hex), t = printColor(hex), code = chipCode(hex);
  const v = (e.id.charCodeAt(e.id.length - 1) + i + (side === "hate" ? 1 : 0)) % 4;
  return (
    <div className="item">
      <button
        className={`chip${flipped ? " on" : ""}`}
        style={{ "--c": hex, "--t": t, "--r": v % 2 ? "0 22px 0 0" : "0" } as React.CSSProperties}
        aria-pressed={flipped}
        aria-label={`${c.name}, tap to see who picked it`}
        onClick={onFlip}
      >
        <div className="inner">
          <div className="face front">
            {v === 1 && <><span className="dot" /><span className="tag">{code.slice(0, 2) + code.slice(5, 6)}</span></>}
            {v === 3 && <><span className="star">★</span><span className="tag">{code.slice(2, 4) + code.slice(6, 7)}</span></>}
            <span className="code">{hex.toUpperCase()}</span>
          </div>
          <div className="face back">
            <b>{e.who}</b>
            <em>{c.name}</em>
            <span>{c.why}</span>
          </div>
        </div>
      </button>
      <p className="cap">{c.name}</p>
    </div>
  );
}

export default function Palettes({ entries, emptyText }: { entries: Entry[]; emptyText: string }) {
  const [view, setView] = useState<"pal" | "pair">("pal");
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const keyOf = (e: Entry, s: Side) => `${e.id}:${s}`;
  const all = entries.flatMap((e) => [keyOf(e, "love"), keyOf(e, "hate")]);
  const allOn = all.length > 0 && all.every((k) => flipped.has(k));
  const toggle = (k: string) => setFlipped((f) => { const n = new Set(f); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const chip = (e: Entry, s: Side, i: number) => (
    <Chip key={keyOf(e, s)} e={e} side={s} i={i} flipped={flipped.has(keyOf(e, s))} onFlip={() => toggle(keyOf(e, s))} />
  );
  const grid = (s: Side) => (
    <div className="grid">{entries.length ? entries.map((e, i) => chip(e, s, i)) : <p className="empty">{emptyText}</p>}</div>
  );

  return (
    <>
      <div className="tabs">
        <button aria-pressed={view === "pal"} onClick={() => setView("pal")}>Two palettes</button>
        <button aria-pressed={view === "pair"} onClick={() => setView("pair")}>Each person&apos;s pair</button>
        <button onClick={() => setFlipped(allOn ? new Set() : new Set(all))}>{allOn ? "Flip back" : "Flip all"}</button>
      </div>
      {view === "pal" ? (
        <div className="pals">
          <div><h2>Drawn to</h2>{grid("love")}</div>
          <div><h2>Pushed away by</h2>{grid("hate")}</div>
        </div>
      ) : (
        <div className="pairs">
          {entries.length ? entries.map((e, i) => (
            <div className="item" key={e.id}>
              <div className="two">{chip(e, "love", i)}{chip(e, "hate", i)}</div>
              <p className="cap soft">{e.who}</p>
            </div>
          )) : <p className="empty">{emptyText}</p>}
        </div>
      )}
    </>
  );
}
