"use client";
import { useEffect, useState } from "react";
import Palette from "./Palette";
import Share from "./Share";
import Stepper from "./Stepper";
import { SketchGrid } from "./Doodles";
import { okHex } from "@/lib/color";
import type { Entry, Story } from "@/lib/types";

const KIND = { twins: "color twins", opposites: "opposites", crossed: "crossed wires" } as const;

type StoryAction = { onRead: () => void; reading: boolean; err: string };

/** The finished sheet, shown one page at a time. */
export default function Results({ entries, story, groupName, inviteUrl, action, note }: {
  entries: Entry[]; story: Story | null; groupName: string; inviteUrl?: string; action?: StoryAction; note?: string;
}) {
  const byName = (n: string) => entries.find((e) => e.who.toLowerCase() === n.toLowerCase());
  const stale = !!story && story.n !== entries.length;

  const readButton = action && (
    <p style={{ marginTop: 28 }}>
      <button className="big" onClick={action.onRead} disabled={action.reading || entries.length < 2}>
        {action.reading ? "reading your colors…" : story ? "read it again" : "read our color story"}
      </button>
      {action.err && <span className="note err"> {action.err}</span>}
    </p>
  );

  const pages: { key: string; body: React.ReactNode }[] = [
    { key: "drawn", body: <><h2>Drawn to</h2><p className="quiet">tap a chip to see who picked it, and why</p><Palette entries={entries} side="love" /></> },
    { key: "pushed", body: <><h2>Pushed away by</h2><p className="quiet">tap a chip to see who picked it, and why</p><Palette entries={entries} side="hate" /></> },
  ];

  if (!story) {
    pages.push({ key: "story", body: (
      <div className="center">
        <h2>our color story</h2>
        <p className="lede">{entries.length < 2 ? "Once two or more friends are on the sheet, " : ""}Claude reads every color and every reason, gives your group a color identity, and places each of you on a chart.</p>
        {readButton}
      </div>
    ) });
  } else {
    const { x, y } = story.axes;
    pages.push(
      { key: "identity", body: (
        <div className="center">
          <p className="quiet">our color identity</p>
          <p className="identity">{story.identity}</p>
          <div className="strip">{entries.map((e) => <i key={e.id} style={{ background: okHex(e.love.hex) }} />)}</div>
          <p className="lede">{story.portrait}</p>
          {note && <p className="quiet">{note}</p>}
          {stale && <p className="quiet">New chips arrived since this reading.</p>}
          {stale && readButton}
        </div>
      ) },
      { key: "chart", body: (
        <>
          <h2>Where we each sit</h2>
          <div className="align">
            <span />
            <div className="axx ax"><span>{x.a}</span><span>{x.b}</span><span>{x.c}</span></div>
            <div className="axy ax"><span>{y.c}</span><span>{y.b}</span><span>{y.a}</span></div>
            <div className="cells">
              <SketchGrid />
              {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (
                <div className="cell" key={`${r}${c}`}>
                  <h4>{story.cells[r * 3 + c]}</h4>
                  {story.people.filter((p) => p.row === r && p.col === c).map((p) => {
                    const e = byName(p.name);
                    return <span className="who" key={p.name}>{e && <i style={{ background: okHex(e.love.hex) }} />}{p.name}</span>;
                  })}
                </div>
              )))}
            </div>
            <span />
            <p className="axname quiet">across: {x.name} · down: {y.name}</p>
          </div>
        </>
      ) },
      { key: "people", body: (
        <>
          <h2>Each of you</h2>
          <div className="people">
            {story.people.map((p) => {
              const e = byName(p.name);
              return (
                <div className="person" key={p.name}>
                  <span className="sw">{e && <><i style={{ background: okHex(e.love.hex) }} /><i style={{ background: okHex(e.hate.hex) }} /></>}</span>
                  <div><b>{p.name}</b><p className="title">{p.title}</p><p>{p.read}</p></div>
                </div>
              );
            })}
          </div>
        </>
      ) },
    );
    if (story.kinship.length) pages.push({ key: "kin", body: (
      <>
        <h2>Twins, opposites, crossed wires</h2>
        <div className="kin">
          {story.kinship.map((k, i) => {
            const a = byName(k.a), b = byName(k.b);
            return (
              <div className="pairline" key={i}>
                <p className="names"><span className="hand">{k.a}</span> {a && <i style={{ background: okHex(a.love.hex) }} />} &amp; {b && <i style={{ background: okHex(b.love.hex) }} />} <span className="hand">{k.b}</span></p>
                <p className="quiet">{KIND[k.kind]}</p>
                <p>{k.text}</p>
              </div>
            );
          })}
        </div>
        {!stale && readButton}
      </>
    ) });
  }
  pages.push({ key: "share", body: <Share entries={entries} story={story} groupName={groupName} inviteUrl={inviteUrl} /> });

  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<"fwd" | "rev">("fwd");
  const go = (n: number) => { setDir(n > at ? "fwd" : "rev"); setAt(n); };
  const page = Math.min(at, pages.length - 1);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [page]);

  return (
    <div className="results">
      <div className={`screen ${dir}`} key={pages[page].key}>{pages[page].body}</div>
      <Stepper at={page} n={pages.length}
        onBack={page > 0 ? () => go(page - 1) : undefined}
        onNext={page < pages.length - 1 ? () => go(page + 1) : undefined} />
    </div>
  );
}
