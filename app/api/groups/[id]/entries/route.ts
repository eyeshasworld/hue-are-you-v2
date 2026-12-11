import { NextResponse } from "next/server";
import { db, publicEntry } from "@/lib/store";
import { hashToken, newEntryId, newToken, validGroupId } from "@/lib/ids";
import { EntryInput, LIMITS } from "@/lib/types";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validGroupId(id) || !(await db().getGroup(id))) return NextResponse.json({ error: "That group doesn't exist." }, { status: 404 });
  const parsed = EntryInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Fill in your name, both colors, their names and your whys." }, { status: 400 });
  if ((await db().listEntries(id)).length >= LIMITS.maxPeople)
    return NextResponse.json({ error: `This sheet is full (${LIMITS.maxPeople} people).` }, { status: 409 });
  const token = newToken();
  const entry = { ...parsed.data, id: newEntryId(), at: Date.now(), tokenHash: hashToken(token) };
  await db().putEntry(id, entry);
  return NextResponse.json({ entry: publicEntry(entry), token });
}
