"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Palettes from "@/components/Palettes";
import StoryView from "@/components/StoryView";
import { SAMPLE_ENTRIES, SAMPLE_STORY } from "@/lib/sample";
import { LIMITS } from "@/lib/types";

const toCode = (s: string) => {
  const t = s.trim();
  const m = t.match(/\/g\/([a-z0-9-]+)/i);
  return (m ? m[1] : t).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
};

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function start(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/groups", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/g/${data.id}`);
    } catch (e) { setErr((e as Error).message || "Couldn't start the sheet. Try again."); setBusy(false); }
  }

  return (
    <main className="sheet">
      <header>
        <span className="brand">Hue Are You</span>
        <h1>What colors are we right now?</h1>
        <p className="soft">The color you&apos;re most drawn to, the one you&apos;re least drawn to, and why. Do it with your friends, then read your group&apos;s color story.</p>
      </header>

      <div className="row" style={{ marginTop: 24 }}>
        <form onSubmit={start} style={{ flex: "1 1 300px" }}>
          <label htmlFor="gname">Start a sheet for your group</label>
          <div className="row"><div><input id="gname" maxLength={LIMITS.groupName} placeholder="the sunday dinner lot" required value={name} onChange={(e) => setName(e.target.value)} /></div><button disabled={busy}>Start</button></div>
        </form>
        <form onSubmit={(e) => { e.preventDefault(); const c = toCode(code); if (c.length >= 3) router.push(`/g/${c}`); }} style={{ flex: "1 1 300px" }}>
          <label htmlFor="gcode">Or paste an invite link or code</label>
          <div className="row"><div><input id="gcode" maxLength={200} placeholder="sunday-dinner-k3f9" autoCapitalize="off" required value={code} onChange={(e) => setCode(e.target.value)} /></div><button>Join</button></div>
        </form>
      </div>
      {err && <p className="note err">{err}</p>}
      <p className="note">Below is an example sheet with made-up friends.</p>

      <Palettes entries={SAMPLE_ENTRIES} emptyText="" />
      <section>
        <h2>Our color story</h2>
        <StoryView story={SAMPLE_STORY} entries={SAMPLE_ENTRIES} note="An example reading for the example sheet." />
      </section>
    </main>
  );
}
