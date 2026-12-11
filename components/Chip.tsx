"use client";
import { chipCode, okHex } from "@/lib/color";

/** A paint sample card like the ones on a hardware-store rack: card stock, a punched hole,
    the color, and a white strip with the color's name and code. Every chip is the same shape;
    each sits at its own slight angle, as if laid down by hand. */
export function Chip({ hex: raw, seed, flipped, onFlip, back, label }: {
  hex: string; seed: number; flipped?: boolean; onFlip?: () => void; back?: React.ReactNode; label: string;
}) {
  const hex = okHex(raw), code = chipCode(hex);
  const rot = (((seed * 37) % 7) - 3) * 0.45; // -1.35deg .. 1.35deg
  const face = (
    <div className="face front">
      <div className="card">
        <div className="swatch"><span className="hole" /></div>
        <div className="label">
          <span className="lname">{label}</span>
          <span className="lcode">{code} · {hex.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
  const style = { "--c": hex, "--rot": `${rot}deg` } as React.CSSProperties;
  if (!onFlip) return <div className="chip still" style={style} role="img" aria-label={label}><div className="inner">{face}</div></div>;
  return (
    <button className={`chip${flipped ? " on" : ""}`} style={style} aria-pressed={!!flipped} aria-label={`${label}, tap to turn it over`} onClick={onFlip}>
      <div className="inner">
        {face}
        <div className="face back"><div className="card cardback">{back}</div></div>
      </div>
    </button>
  );
}
