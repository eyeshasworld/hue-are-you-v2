"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChipFan } from "@/components/Doodles";
import Results from "@/components/Results";
import Stepper from "@/components/Stepper";
import { SAMPLE_ENTRIES, SAMPLE_STORY } from "@/lib/sample";
import { LIMITS } from "@/lib/types";

const toCode = (s: string) => {
  const t = s.trim(), m = t.match(/\/g\/([a-z0-9-]+)/i);
  return (m ? m[1] : t).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
};

export default function Home() {
  const router = useRouter();
  const [screen, setScreen] = useState<"hello" | "start" | "join" | "example">("hello");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function start(ev: React.FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return;
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/groups", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/g/${data.id}?add=1`);
    } catch (e) { setErr((e as Error).message || "Couldn't start the sheet. Try again."); setBusy(false); }
  }

  return (
    <main className="sheet">
      <header className="top">{screen !== "hello" && <button className="wordmark" onClick={() => setScreen("hello")}>hue are you</button>}</header>
      <div className="stage">

      {screen === "hello" && (
        <div className="screen hello">
          <ChipFan />
          <h1 className="title">hue are you?</h1>
          <p className="tagline">one color you love, one you don&apos;t. compare with friends.</p>
          <p style={{ marginTop: 34 }}><button className="big" onClick={() => setScreen("start")}>start a sheet</button></p>
          <p className="quiet" style={{ marginTop: 22 }}>
            <button className="link" onClick={() => setScreen("join")}>join with a link</button>
            <span aria-hidden="true"> · </span>
            <button className="link" onClick={() => setScreen("example")}>see an example</button>
          </p>
        </div>
      )}

      {screen === "start" && (
        <form className="screen ask" onSubmit={start}>
          <h2 className="q">What&apos;s your group called?</h2>
          <p className="quiet">like “the sunday dinner lot”</p>
          <input className="handin" autoFocus maxLength={LIMITS.groupName} value={name} onChange={(e) => setName(e.target.value)} aria-label="Group name" />
          {err && <p className="note err">{err}</p>}
          <Stepper at={0} n={1} onBack={() => setScreen("hello")} onNext={() => {}} nextLabel={busy ? "starting…" : "start"} nextDisabled={busy || !name.trim()} />
        </form>
      )}

      {screen === "join" && (
        <form className="screen ask" onSubmit={(e) => { e.preventDefault(); const c = toCode(code); if (c.length >= 3) router.push(`/g/${c}`); }}>
          <h2 className="q">Paste the link a friend sent you</h2>
          <p className="quiet">or just the group code</p>
          <input className="handin" autoFocus autoCapitalize="off" maxLength={200} value={code} onChange={(e) => setCode(e.target.value)} aria-label="Invite link or group code" />
          <Stepper at={0} n={1} onBack={() => setScreen("hello")} onNext={() => {}} nextLabel="join" nextDisabled={toCode(code).length < 3} />
        </form>
      )}

      {screen === "example" && (
        <>
          <p className="quiet center">an example sheet, with made-up friends</p>
          <Results entries={SAMPLE_ENTRIES} story={SAMPLE_STORY} groupName="The example crew" />
        </>
      )}
      </div>
    </main>
  );
}
