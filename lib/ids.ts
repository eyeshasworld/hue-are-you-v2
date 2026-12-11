import "server-only";
import { createHash, randomBytes } from "crypto";

export const slug = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "group";
export const newGroupId = (name: string) => `${slug(name)}-${randomBytes(3).toString("hex")}`;
export const newEntryId = () => "e" + randomBytes(6).toString("hex");
export const newToken = () => randomBytes(24).toString("base64url");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const validGroupId = (id: string) => /^[a-z0-9-]{3,60}$/.test(id);
