import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/store";
import { newGroupId } from "@/lib/ids";
import { LIMITS } from "@/lib/types";

const Body = z.object({ name: z.string().trim().min(1).max(LIMITS.groupName) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Give your group a name." }, { status: 400 });
  const group = { id: newGroupId(parsed.data.name), name: parsed.data.name, created: Date.now(), story: null };
  await db().putGroup(group);
  return NextResponse.json({ id: group.id });
}
