"use client";
import { chipCode, okHex, printColor } from "@/lib/color";

/** A paint chip with rough, hand-cut edges. Tapping flips it to show the back. */
export function Chip({ hex: raw, seed, flipped, onFlip, back, label }: {
  hex: string; seed: number; flipped?: boolean; onFlip?: () => void; back?: React.ReactNode; label: string;
}) {
  const hex = okHex(raw), t = printColor(hex), code = chipCode(hex), v = seed % 4;
  const face = (
    <div className="face front">
      <div className="paint" style={{ borderRadius: v % 2 ? "0 22px 0 0" : 0 }} />
      {v === 1 && <><span className="dot" /><span className="tag">{code.slice(0, 2) + code.slice(5, 6)}</span></>}
      {v === 3 && <><span className="star">★</span><span className="tag">{code.slice(2, 4) + code.slice(6, 7)}</span></>}
      <span className="code">{hex.toUpperCase()}</span>
    </div>
  );
  const style = { "--c": hex, "--t": t } as React.CSSProperties;
  if (!onFlip) return <div className="chip still" style={style} role="img" aria-label={label}><div className="inner">{face}</div></div>;
  return (
    <button className={`chip${flipped ? " on" : ""}`} style={style} aria-pressed={!!flipped} aria-label={`${label}, tap to turn it over`} onClick={onFlip}>
      <div className="inner">
        {face}
        <div className="face back"><div className="edge" />{back}</div>
      </div>
    </button>
  );
}
