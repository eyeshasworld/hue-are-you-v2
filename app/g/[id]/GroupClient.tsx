"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AddForm from "@/components/AddForm";
import Palettes from "@/components/Palettes";
import Share from "@/components/Share";
import StoryView from "@/components/StoryView";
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

export default function GroupClient({ id }: { id: string }) {
  const [view, setView] = useState<GroupView | null>(null);
  const [missing, setMissing] = useState(false);
  const [mine, setMine] = useState<Mine | null>(null);
  const [reading, setReading] = useState(false);
  const [storyErr, setStoryErr] = useState("");
  const [origin, setOrigin] = useState("");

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
      <Link className="brand" href="/">Hue Are You</Link>
      <h1>We couldn&apos;t find that sheet</h1>
      <p className="soft">Check the link or code, or start a new one.</p>
      <p style={{ marginTop: 20 }}><Link className="btn" href="/">Start a sheet</Link></p>
    </main>
  );
  if (!view) return <main className="sheet"><Link className="brand" href="/">Hue Are You</Link><p className="soft">Opening the sheet…</p></main>;

  const { group, entries } = view;
  const myEntry = entries.find((e) => e.id === mine?.id) ?? null;
  const story = group.story;
  const stale = story && story.n !== entries.length;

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
      return null;
    } catch (e) { return (e as Error).message; }
  }
  async function remove(): Promise<string | null> {
    if (!mine) return null;
    try {
      await json(await fetch(`/api/groups/${id}/entries/${mine.id}`, { method: "DELETE", headers: { "x-edit-token": mine.token } }));
      saveMine(id, null); setMine(null);
      await refresh();
      return null;
    } catch (e) { return (e as Error).message; }
  }
  async function readStory() {
    setReading(true); setStoryErr("");
    try { await json(await fetch(`/api/groups/${id}/story`, { method: "POST" })); await refresh(); }
    catch (e) { setStoryErr((e as Error).message); }
    setReading(false);
  }

  return (
    <main className="sheet">
      <header>
        <Link className="brand" href="/">Hue Are You</Link>
        <h1>{group.name}</h1>
        <p className="soft">The color you&apos;re most drawn to, the one you&apos;re least drawn to, and why. Tap a chip to turn it over.</p>
        <p className="soft">Group code: <span className="up" style={{ color: "var(--ink)" }}>{group.id}</span></p>
      </header>

      <Palettes entries={entries} emptyText="No chips yet. Add yours below, then send your friends the invite link." />

      <AddForm mine={myEntry} onSave={save} onRemove={remove} />

      <section>
        <h2>Our color story</h2>
        {story
          ? <StoryView story={story} entries={entries} note={stale ? "New chips arrived since this reading. Read it again to include everyone." : undefined} />
          : <p className="soft">{entries.length < 2 ? "Once two or more friends are on the sheet, " : ""}Claude reads every color and every reason, gives the group a color identity, and places each of you on a chart, so you can see who&apos;s alike and who&apos;s opposite.</p>}
        <div style={{ marginTop: 18 }}>
          <button onClick={readStory} disabled={reading || entries.length < 2}>{reading ? "Reading your colors…" : story ? "Read it again" : "Read our color story"}</button>
          {storyErr && <span className="note err">{storyErr}</span>}
        </div>
      </section>

      <Share entries={entries} story={story} groupName={group.name} inviteUrl={origin ? `${origin}/g/${group.id}` : undefined} />

      <footer><Link href="/">Make one with your friends</Link></footer>
    </main>
  );
}
