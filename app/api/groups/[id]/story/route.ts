import { NextResponse } from "next/server";
import { db, publicEntry, setStory } from "@/lib/store";
import { validGroupId } from "@/lib/ids";
import { writeStory } from "@/lib/story";

export const maxDuration = 300;

const COOLDOWN_MS = 30_000;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const group = validGroupId(id) ? await db().getGroup(id) : null;
  if (!group) return NextResponse.json({ error: "That group doesn't exist." }, { status: 404 });
  const entries = (await db().listEntries(id)).map(publicEntry).sort((a, b) => a.at - b.at);
  if (entries.length < 2) return NextResponse.json({ error: "Needs at least two friends on the sheet." }, { status: 400 });
  if (group.story && Date.now() - group.story.at < COOLDOWN_MS)
    return NextResponse.json({ error: "A reading just finished. Give it a moment before asking again." }, { status: 429 });
  try {
    const story = await writeStory(entries);
    await setStory(id, story);
    return NextResponse.json({ story });
  } catch (e) {
    console.error("color story failed", e);
    return NextResponse.json({ error: "Couldn't read the story this time. Try again in a bit." }, { status: 502 });
  }
}
