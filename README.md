# CoolVibes

**Get hype from friends** — structured compliments, vibe polls, and guess-who games. Positive-only by design, not just by moderation.

## Why CoolVibes ≠ NGL / Sarahah

| Old confession apps | CoolVibes |
|---------------------|-----------|
| Blank text box | **Structured prompt menu** |
| "Say anything" | **Compliment-only formats** |
| One-shot reveal | **Count → guess game → vibe report** |
| Moderate after harm | **Cruelty doesn't fit the format** |

## Features (v0.1)

- **Structured prompts:** adjective picker, appreciation, vibe poll, guess games
- **Positive-only inputs:** curated adjectives + toxicity filter on free text
- **Gamified reveal:** inbox count, guess-who mini-game, shareable vibe report card
- **Safety backstop:** profanity filter, 8 submissions/hour/device, report button, 13+ ToS copy
- **Sender streaks:** compliment streak counter (local demo)

## Run locally

```bash
cd coolvibes
npm install
npm run dev
```

Open http://localhost:5173

## Flow

1. **Create** → `/create` → get share link + private inbox URL
2. **Send** → `/v/{slug}` → pick prompt → send hype
3. **Inbox** → `/inbox/{slug}?token=…` → count, vibe report, guess game

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- React Router
- localStorage (demo — swap for API + Postgres for production)

## Production next steps

- [ ] Backend API with real rate limits (IP + device fingerprint)
- [ ] Optional sender hints for guess-who matching
- [ ] Weekly vibe report cron + push notifications
- [ ] Leaderboard for top hype senders (opt-in)
- [ ] Cloudflare Workers deploy

## License

MIT
