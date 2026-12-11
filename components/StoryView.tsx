"use client";
import { okHex } from "@/lib/color";
import type { Entry, Story } from "@/lib/types";

const KIND = { twins: "color twins", opposites: "opposites", crossed: "crossed wires" } as const;

export default function StoryView({ story, entries, note }: { story: Story; entries: Entry[]; note?: string }) {
  const byName = (n: string) => entries.find((e) => e.who.toLowerCase() === n.toLowerCase());
  const { x, y } = story.axes;
  return (
    <div>
      <p className="identity">{story.identity}</p>
      <div className="strip">{entries.map((e) => <i key={e.id} style={{ background: okHex(e.love.hex) }} />)}</div>
      <p>{story.portrait}</p>
      {note && <p className="note">{note}</p>}

      <h3 style={{ marginTop: 40 }}>Where we each sit</h3>
      <div className="align">
        <span />
        <div className="axx ax"><span>{x.a}</span><span>{x.b}</span><span>{x.c}</span></div>
        {/* rotated text runs bottom to top, so the labels go in reverse */}
        <div className="axy ax"><span>{y.c}</span><span>{y.b}</span><span>{y.a}</span></div>
        <div className="cells">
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
        <p className="axname soft">across: {x.name} · down: {y.name}</p>
      </div>

      <div className="people">
        {story.people.map((p) => {
          const e = byName(p.name);
          return (
            <div className="person" key={p.name}>
              <span className="sw">{e && <><i style={{ background: okHex(e.love.hex) }} /><i style={{ background: okHex(e.hate.hex) }} /></>}</span>
              <div><b>{p.name}: {p.title}</b><p>{p.read}</p></div>
            </div>
          );
        })}
      </div>

      {story.kinship.length > 0 && (
        <>
          <h3 style={{ marginTop: 30 }}>Twins, opposites, crossed wires</h3>
          <ul>{story.kinship.map((k, i) => <li key={i}><span className="up">{k.a} &amp; {k.b}, {KIND[k.kind]}:</span> {k.text}</li>)}</ul>
        </>
      )}
      {story.questions.length > 0 && (
        <>
          <h3 style={{ marginTop: 20 }}>Ask each other</h3>
          <ul>{story.questions.map((q, i) => <li key={i}>{q}</li>)}</ul>
        </>
      )}
    </div>
  );
}
