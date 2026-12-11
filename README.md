# Hue Are You

A group color game. Each friend picks the color they're most drawn to and the one they're least drawn to right now, names it, and says why. The answers become two paint-chip palettes on a plain sheet with pencil captions. Tap a chip to flip it and see who picked it and why. Claude reads the colors and reasons and writes the group's color story: a color identity, an alignment chart that places each friend, a line about each person, and color twins and opposites. Everything is drawn by hand and shown one screen at a time. Sheets and the chart save as images sized for posts, stories or square.

## Fonts

- **ZT Bros Oskon 90s** by Zelow Type (`app/fonts/ZTBrosOskon90s-*.otf`) for headings, labels and body text.
- **Nillie's Love Letters** by Aga Silva (`app/fonts/NilliesLoveLetters.ttf`) for everything people write: color names, whys and names.
- Archivo (Google Fonts) for the tiny printed code on each chip.

Nillie's Love Letters is free for personal, non-commercial use only. Its license says commercial use needs a paid license from the designer, and it may not be modified. The ZT Bros Oskon 90s files carry no license text; check Zelow Type's terms before a public launch.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/eyeshasworld/hue-are-you-v2.git
cd hue-are-you-v2
npm install
npm run dev
```

Open http://localhost:3000.

Groups are saved in `.data/db.json` in the project folder, so you don't need a database to try it locally.

### The color story (Claude)

The color story calls the Claude API (model `claude-opus-5-5`). Give it credentials one of two ways:

- `ant auth login` (Anthropic CLI browser sign-in, uses a Claude Console account), or
- copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY` (create a key at https://platform.claude.com).

Everything else works without credentials; only the "Read our color story" button needs them.

To let friends on other devices join while it runs on your computer, they need to reach your machine (same Wi-Fi, using your computer's local IP address and port 3000). For a real public link, deploy to Vercel.

## Deploy to Vercel (later)

1. Import the repo in Vercel.
2. In the project's **Storage** tab, add **Upstash for Redis** from the Marketplace. It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` yourself).
3. Add `ANTHROPIC_API_KEY` under **Settings → Environment Variables**.
4. Deploy.

On Vercel the app refuses to fall back to the file store, because serverless functions have no lasting disk.

## How it works

- `app/page.tsx`: home page, start or join a sheet, with an example sheet.
- `app/g/[id]`: a group's sheet. It refreshes every few seconds so new picks show up.
- `app/api/groups/...`: create a group, read it, add/edit/remove your own entry, and write the color story.
- `lib/store.ts`: storage, either Upstash Redis or a local JSON file.
- `lib/story.ts`: the Claude prompt and structured output for the color story.
- `lib/exportImage.ts`: draws the shareable images on a canvas.

There are no accounts. When you add your chips, the server gives your browser a private edit token, so only you can change or remove them later from the same browser.
