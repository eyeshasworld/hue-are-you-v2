import type { Entry, Story } from "./types";

export const SAMPLE_ENTRIES: Entry[] = [
  { id: "s1", at: 1, who: "Maya", love: { hex: "#2a4d8f", name: "the colour of the sky 30/03", why: "The afternoon I decided to move. Everything felt possible." }, hate: { hex: "#c8b6a6", name: "beige apartment", why: "It looks like giving up on having opinions." } },
  { id: "s2", at: 2, who: "Jonah", love: { hex: "#1f5a36", name: "the forests in madeira", why: "I want more quiet in my life and this is what quiet looks like." }, hate: { hex: "#ff5fa2", name: "bubblegum alarm", why: "Too loud. I feel like it wants something from me." } },
  { id: "s3", at: 3, who: "Priya", love: { hex: "#f3e57a", name: "that yellow ribbon i found", why: "Small happy things. I am trying to notice them." }, hate: { hex: "#5b6670", name: "monday slate", why: "Feels like a meeting that could have been an email." } },
  { id: "s4", at: 4, who: "Leo", love: { hex: "#c8212b", name: "my favourite lipstick", why: "Confidence. I want to take up space this year." }, hate: { hex: "#9fb0c4", name: "polite blue", why: "Nice, safe, forgettable. I have been that too long." } },
];

export const SAMPLE_STORY: Story = {
  n: 4,
  at: 0,
  identity: "Restless romantics",
  portrait: "Every one of you picked a color tied to a moment or a wish, not a room. You are a group in the middle of becoming something: braver, quieter, more noticing. What you push away is the same thing four ways, the safe default.",
  axes: {
    x: { name: "what you want more of", a: "quiet", b: "both", c: "spark" },
    y: { name: "where your color lives", a: "a memory", b: "right now", c: "who you want to be" },
  },
  cells: ["Soft archivist", "Sentimental flame", "Nostalgic firecracker", "Calm observer", "True neutral", "Present-tense spark", "Peaceful visionary", "Becoming", "Main character"],
  people: [
    { name: "Maya", col: 1, row: 0, title: "The leap", read: "A blue that is a date, not a shade: the moment of choosing for yourself. Anything that looks like settling gets pushed away." },
    { name: "Jonah", col: 0, row: 2, title: "The retreat", read: "Deep green as a plan for a quieter life; bubblegum pink as everything noisy Jonah is stepping away from." },
    { name: "Priya", col: 1, row: 1, title: "The noticer", read: "A yellow that is tiny and found. Joy at a small scale, and no patience for grey that wastes time." },
    { name: "Leo", col: 2, row: 2, title: "The headliner", read: "Red as permission to be seen; the polite blue is an old version of Leo." },
  ],
  kinship: [
    { a: "Maya", b: "Leo", kind: "twins", text: "Both of you push away something \"safe\", and both favorites are about deciding to be bolder." },
    { a: "Jonah", b: "Leo", kind: "opposites", text: "Jonah wants the volume down, Leo wants it up. Same restlessness, opposite cures." },
  ],
  questions: ["Maya, what happened on 30/03?", "Leo, when were you \"polite blue\"?", "Jonah, what is the loudest thing in your life you would turn down first?"],
};
