import { z } from "zod";

export const LIMITS = { who: 30, colorName: 40, why: 180, groupName: 40, maxPeople: 12 };

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/).transform((h) => h.toLowerCase());

export const ColorPick = z.object({
  hex,
  name: z.string().trim().min(1).max(LIMITS.colorName),
  why: z.string().trim().min(1).max(LIMITS.why),
});

export const EntryInput = z.object({
  who: z.string().trim().min(1).max(LIMITS.who),
  love: ColorPick,
  hate: ColorPick,
});

export type ColorPick = z.infer<typeof ColorPick>;
export type EntryInput = z.infer<typeof EntryInput>;

export type Entry = EntryInput & { id: string; at: number };

export type Kinship = { a: string; b: string; kind: "twins" | "opposites" | "crossed"; text: string };

export type Story = {
  n: number;
  at: number;
  identity: string;
  portrait: string;
  axes: {
    x: { name: string; a: string; b: string; c: string };
    y: { name: string; a: string; b: string; c: string };
  };
  cells: string[];
  people: { name: string; col: number; row: number; title: string; read: string }[];
  kinship: Kinship[];
  questions: string[];
};

export type Group = { id: string; name: string; created: number; story: Story | null };

export type GroupView = { group: Group; entries: Entry[] };
