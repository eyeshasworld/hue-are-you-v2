"use client";
import { useState } from "react";
import { chartImage, saveImage, sheetImage, type Size } from "@/lib/exportImage";
import type { Entry, Story } from "@/lib/types";

const fileSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "hue-are-you";

export default function Share({ entries, story, groupName, inviteUrl }: { entries: Entry[]; story: Story | null; groupName: string; inviteUrl?: string }) {
  const [size, setSize] = useState<Size>("post");
  const [names, setNames] = useState(true);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  async function save(kind: "love" | "hate" | "chart") {
    if (!entries.length) { setNote("Add some chips first."); return; }
    try {
      const blob = kind === "chart"
        ? await chartImage({ story: story!, entries, groupName, size, names })
        : await sheetImage({ side: kind, entries, groupName, story, size, names });
      await saveImage(blob, `${fileSlug(groupName)}-${kind === "love" ? "drawn-to" : kind === "hate" ? "pushed-away" : "chart"}-${size}.png`);
      setNote("");
    } catch { setNote("Couldn't make the image. Try again."); }
  }
  async function copy() {
    if (!inviteUrl) return;
    try { await navigator.clipboard.writeText(inviteUrl); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    catch { setNote(`Your invite link: ${inviteUrl}`); }
  }

  return (
    <section>
      <h2>Share it</h2>
      <p className="soft">Send friends the invite link, or save an image for your feed or stories.</p>
      {inviteUrl && <div style={{ marginTop: 8 }}><button onClick={copy}>{copied ? "Copied" : "Copy invite link"}</button></div>}
      <div style={{ marginTop: 14 }}>
        <span className="chk soft">Size:</span>
        {(["post", "story", "square"] as const).map((s) => (
          <label className="chk" key={s}><input type="radio" name="sz" checked={size === s} onChange={() => setSize(s)} />{s}</label>
        ))}
        <label className="chk"><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} />show names</label>
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={() => save("love")}>Drawn-to sheet</button>
        <button onClick={() => save("hate")}>Pushed-away sheet</button>
        {story && <button onClick={() => save("chart")}>Our chart</button>}
      </div>
      {note && <p className="note">{note}</p>}
    </section>
  );
}
