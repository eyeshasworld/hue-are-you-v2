"use client";
import { Arrow, Dots } from "./Doodles";

/** Back / next arrows with pencil progress dots, under one screen at a time. */
export default function Stepper({ at, n, onBack, onNext, nextLabel = "next", nextDisabled, backLabel = "back" }: {
  at: number; n: number; onBack?: () => void; onNext?: () => void; nextLabel?: string; nextDisabled?: boolean; backLabel?: string;
}) {
  return (
    <nav className="stepper">
      <span>{onBack && <button type="button" className="link arrowbtn" onClick={onBack}><Arrow left /> {backLabel}</button>}</span>
      <Dots n={n} at={at} />
      <span>{onNext && <button type="submit" className="link arrowbtn" disabled={nextDisabled} onClick={(e) => { if ((e.currentTarget as HTMLButtonElement).form == null) onNext(); }}>{nextLabel} <Arrow /></button>}</span>
    </nav>
  );
}
