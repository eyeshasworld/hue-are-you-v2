import { NextResponse } from "next/server";
import { db, publicEntry } from "@/lib/store";
import { hashToken, validGroupId } from "@/lib/ids";
import { EntryInput } from "@/lib/types";

type Ctx = { params: Promise<{ id: string; eid: string }> };

/** Only the person who added an entry holds its edit token (kept in their browser). */
async function authorize(req: Request, ctx: Ctx) {
  const { id, eid } = await ctx.params;
  if (!validGroupId(id)) return null;
  const entry = await db().getEntry(id, eid);
  const token = req.headers.get("x-edit-token") || "";
  if (!entry || !token || hashToken(token) !== entry.tokenHash) return null;
  return { id, entry };
}

export async function PUT(req: Request, ctx: Ctx) {
  const ok = await authorize(req, ctx);
  if (!ok) return NextResponse.json({ error: "You can only change your own chips." }, { status: 403 });
  const parsed = EntryInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Fill in your name, both colors, their names and your whys." }, { status: 400 });
  const entry = { ...ok.entry, ...parsed.data };
  await db().putEntry(ok.id, entry);
  return NextResponse.json({ entry: publicEntry(entry) });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const ok = await authorize(req, ctx);
  if (!ok) return NextResponse.json({ error: "You can only remove your own chips." }, { status: 403 });
  await db().deleteEntry(ok.id, ok.entry.id);
  return NextResponse.json({ ok: true });
}
