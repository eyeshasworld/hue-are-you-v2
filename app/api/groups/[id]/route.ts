import { NextResponse } from "next/server";
import { db, publicEntry } from "@/lib/store";
import { validGroupId } from "@/lib/ids";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validGroupId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const group = await db().getGroup(id);
  if (!group) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const entries = (await db().listEntries(id)).map(publicEntry).sort((a, b) => a.at - b.at);
  return NextResponse.json({ group, entries }, { headers: { "Cache-Control": "no-store" } });
}
