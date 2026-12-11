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
    <div className="center">
      <h2>Share it</h2>
      <p className="lede">Save a sheet for your feed or stories{inviteUrl ? ", or send friends the link so they can add theirs" : ""}.</p>
      <div className="saves">
        <button className="big" onClick={() => save("love")}>drawn to</button>
        <button className="big" onClick={() => save("hate")}>pushed away by</button>
        {story && <button className="big" onClick={() => save("chart")}>our chart</button>}
      </div>
      <p className="quiet opts">
        {(["post", "story", "square"] as const).map((s) => (
          <label className="chk" key={s}><input type="radio" name="sz" checked={size === s} onChange={() => setSize(s)} />{s}</label>
        ))}
        <label className="chk"><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} />names</label>
      </p>
      {inviteUrl && <p style={{ marginTop: 26 }}><button className="link" onClick={copy}>{copied ? "copied" : "copy invite link"}</button></p>}
      {note && <p className="note">{note}</p>}
    </div>
  );
}
