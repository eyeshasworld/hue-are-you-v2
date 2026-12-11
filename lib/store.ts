import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import type { Entry, Group, Story } from "./types";

/** A stored entry keeps a hash of its edit token so only its author can change it. */
export type StoredEntry = Entry & { tokenHash: string };

interface Store {
  getGroup(id: string): Promise<Group | null>;
  putGroup(group: Group): Promise<void>;
  listEntries(gid: string): Promise<StoredEntry[]>;
  getEntry(gid: string, eid: string): Promise<StoredEntry | null>;
  putEntry(gid: string, entry: StoredEntry): Promise<void>;
  deleteEntry(gid: string, eid: string): Promise<void>;
}

/* Upstash Redis, used when its env vars are set (on Vercel). */
function redisStore(redis: Redis): Store {
  const gk = (id: string) => `group:${id}`;
  const ek = (id: string) => `entries:${id}`;
  return {
    async getGroup(id) { return (await redis.get<Group>(gk(id))) ?? null; },
    async putGroup(g) { await redis.set(gk(g.id), g); },
    async listEntries(gid) {
      const all = (await redis.hgetall<Record<string, StoredEntry>>(ek(gid))) ?? {};
      return Object.values(all);
    },
    async getEntry(gid, eid) { return (await redis.hget<StoredEntry>(ek(gid), eid)) ?? null; },
    async putEntry(gid, e) { await redis.hset(ek(gid), { [e.id]: e }); },
    async deleteEntry(gid, eid) { await redis.hdel(ek(gid), eid); },
  };
}

/* A JSON file on disk, for running on your own computer. */
type FileDb = { groups: Record<string, Group & { entries: Record<string, StoredEntry> }> };
function fileStore(file: string): Store {
  let queue: Promise<unknown> = Promise.resolve();
  async function read(): Promise<FileDb> {
    try { return JSON.parse(await fs.readFile(file, "utf8")) as FileDb; }
    catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return { groups: {} }; throw e; }
  }
  async function write(db: FileDb) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = file + ".tmp";
    await fs.writeFile(tmp, JSON.stringify(db, null, 2));
    await fs.rename(tmp, file);
  }
  /** Run read-modify-write steps one at a time so concurrent requests don't clobber each other. */
  function update(fn: (db: FileDb) => void) {
    const next = queue.then(async () => { const db = await read(); fn(db); await write(db); });
    queue = next.catch(() => {});
    return next;
  }
  return {
    async getGroup(id) {
      const g = (await read()).groups[id];
      if (!g) return null;
      const { entries: _e, ...group } = g;
      return group;
    },
    putGroup: (g) => update((db) => { db.groups[g.id] = { ...g, entries: db.groups[g.id]?.entries ?? {} }; }),
    async listEntries(gid) { return Object.values((await read()).groups[gid]?.entries ?? {}); },
    async getEntry(gid, eid) { return (await read()).groups[gid]?.entries[eid] ?? null; },
    putEntry: (gid, e) => update((db) => { const g = db.groups[gid]; if (g) g.entries[e.id] = e; }),
    deleteEntry: (gid, eid) => update((db) => { delete db.groups[gid]?.entries[eid]; }),
  };
}

function makeStore(): Store {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return redisStore(new Redis({ url, token }));
  if (process.env.VERCEL) throw new Error("Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN: Vercel has no lasting disk for the file store.");
  return fileStore(path.join(process.cwd(), ".data", "db.json"));
}

let store: Store | null = null;
export const db = () => (store ??= makeStore());

export const publicEntry = ({ tokenHash: _t, ...e }: StoredEntry): Entry => e;
export async function setStory(gid: string, story: Story) {
  const g = await db().getGroup(gid);
  if (g) await db().putGroup({ ...g, story });
}
