"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AddWizard from "@/components/AddWizard";
import { ChipFan } from "@/components/Doodles";
import Results from "@/components/Results";
import type { EntryInput, GroupView } from "@/lib/types";

type Mine = { id: string; token: string };
const mineKey = (gid: string) => `hue-mine-${gid}`;
function loadMine(gid: string): Mine | null {
  try { return JSON.parse(localStorage.getItem(mineKey(gid)) || "null"); } catch { return null; }
}
function saveMine(gid: string, m: Mine | null) {
  try { if (m) localStorage.setItem(mineKey(gid), JSON.stringify(m)); else localStorage.removeItem(mineKey(gid)); } catch {}
}
async function json<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Something went wrong.");
  return data as T;
}

export default function GroupClient({ id, start }: { id: string; start: "intro" | "add" | "results" }) {
  const [view, setView] = useState<GroupView | null>(null);
  const [missing, setMissing] = useState(false);
  const [mine, setMine] = useState<Mine | null>(null);
  const [screen, setScreen] = useState<"intro" | "add" | "results">(start);
  const [reading, setReading] = useState(false);
  const [storyErr, setStoryErr] = useState("");
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/groups/${id}`, { cache: "no-store" });
    if (res.status === 404) { setMissing(true); return; }
    if (res.ok) setView(await res.json());
  }, [id]);

  useEffect(() => {
    setMine(loadMine(id));
    setOrigin(location.origin);
    refresh();
    // new picks show up as friends add them
    const t = setInterval(() => { if (document.visibilityState === "visible") refresh(); }, 4000);
    return () => clearInterval(t);
  }, [id, refresh]);

  if (missing) return (
    <main className="sheet">
      <header className="top"><Link className="wordmark" href="/">hue are you</Link></header>
      <div className="stage"><div className="screen hello">
        <h1>We couldn&apos;t find that sheet</h1>
        <p className="lede">Check the link, or start a new one.</p>
        <p style={{ marginTop: 30 }}><Link className="big" href="/">start a sheet</Link></p>
      </div></div>
    </main>
  );
  if (!view) return <main className="sheet"><header className="top"><Link className="wordmark" href="/">hue are you</Link></header><div className="stage"><p className="quiet center loading">opening the sheet…</p></div></main>;

  const { group, entries } = view;
  const myEntry = entries.find((e) => e.id === mine?.id) ?? null;
  const inviteUrl = origin ? `${origin}/g/${group.id}` : undefined;
  const fanColors = entries.length ? [0, 1, 2].map((i) => entries[i % entries.length][i === 1 ? "hate" : "love"].hex) : undefined;

  async function save(input: EntryInput): Promise<string | null> {
    try {
      if (myEntry && mine) {
        await json(await fetch(`/api/groups/${id}/entries/${mine.id}`, { method: "PUT", headers: { "content-type": "application/json", "x-edit-token": mine.token }, body: JSON.stringify(input) }));
      } else {
        const r = await json<{ entry: { id: string }; token: string }>(await fetch(`/api/groups/${id}/entries`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) }));
        const m = { id: r.entry.id, token: r.token };
        saveMine(id, m); setMine(m);
      }
      await refresh();
      setScreen("results");
      return null;
    } catch (e) { return (e as Error).message; }
  }
  async function remove(): Promise<string | null> {
    if (!mine) return null;
    try {
      await json(await fetch(`/api/groups/${id}/entries/${mine.id}`, { method: "DELETE", headers: { "x-edit-token": mine.token } }));
      saveMine(id, null); setMine(null);
      await refresh();
      setScreen("intro");
      return null;
    } catch (e) { return (e as Error).message; }
  }
  async function readStory() {
    setReading(true); setStoryErr("");
    try { await json(await fetch(`/api/groups/${id}/story`, { method: "POST" })); await refresh(); }
    catch (e) { setStoryErr((e as Error).message); }
    setReading(false);
  }
  async function copy() {
    if (!inviteUrl) return;
    try { await navigator.clipboard.writeText(inviteUrl); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {}
  }

  return (
    <main className="sheet">
      <header className="top">
        <Link className="wordmark" href="/">hue are you</Link>
        {screen !== "intro" && <button className="crumb" onClick={() => setScreen("intro")}>{group.name}</button>}
      </header>
      <div className="stage">

      {screen === "intro" && (
        <div className="screen hello">
          <ChipFan colors={fanColors} />
          <h1>{group.name}</h1>
          <p className="lede">
            {entries.length === 0 ? "Nobody's added their colors yet." : entries.length === 1 ? "One friend has added their colors." : `${entries.length} friends have added their colors.`}
          </p>
          <p style={{ marginTop: 30 }}>
            <button className="big" onClick={() => setScreen("add")}>{myEntry ? "change my colors" : "add my colors"}</button>
          </p>
          <p className="quiet" style={{ marginTop: 22 }}>
            {entries.length > 0 && <><button className="link" onClick={() => setScreen("results")}>see the sheet</button><span aria-hidden="true"> · </span></>}
            <button className="link" onClick={copy}>{copied ? "copied" : "copy invite link"}</button>
          </p>
        </div>
      )}

      {screen === "add" && <AddWizard mine={myEntry} onSave={save} onRemove={remove} onCancel={() => setScreen("intro")} />}

      {screen === "results" && (
        <Results entries={entries} story={group.story} groupName={group.name} inviteUrl={inviteUrl}
          action={{ onRead: readStory, reading, err: storyErr }} />
      )}

      </div>
      <footer><Link className="link" href="/">make one with your friends</Link></footer>
    </main>
  );
}
