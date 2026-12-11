"use client";
import { useState } from "react";
import { Chip } from "./Chip";
import type { Entry } from "@/lib/types";

export default function Palette({ entries, side }: { entries: Entry[]; side: "love" | "hate" }) {
  const [on, setOn] = useState<Set<string>>(new Set());
  const allOn = entries.length > 0 && entries.every((e) => on.has(e.id));
  const toggle = (id: string) => setOn((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <>
      <div className="grid">
        {entries.map((e, i) => {
          const c = e[side];
          return (
            <div className="item" key={e.id} style={{ "--i": i } as React.CSSProperties}>
              <Chip hex={c.hex} seed={e.id.charCodeAt(e.id.length - 1) + i + (side === "hate" ? 1 : 0)} label={c.name}
                flipped={on.has(e.id)} onFlip={() => toggle(e.id)}
                back={<><b>{e.who}</b><span>{c.why}</span></>} />
              <p className="cap">{c.name}</p>
            </div>
          );
        })}
      </div>
      {entries.length > 1 && <p className="flipall"><button className="link" onClick={() => setOn(allOn ? new Set() : new Set(entries.map((e) => e.id)))}>{allOn ? "turn them all back" : "turn them all over"}</button></p>}
    </>
  );
}
