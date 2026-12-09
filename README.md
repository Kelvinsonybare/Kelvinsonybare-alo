# Àlọ́

Read, listen, or read along with African books and folktales: in English,
Yorùbá, Igbo, Hausa and Nigerian Pidgin, narrated in local voices, and built for
patchy data. A concept test build by Kelvin Sonybare.

- Product requirements: the Àlọ́ PRD (Claude Docs)
- Brand: Àlọ́ brand guidelines v1.0
- Human UI rules every screen follows: [`docs/UI-PRINCIPLES.md`](docs/UI-PRINCIPLES.md)
- Decisions so far: [`docs/DECISIONS.md`](docs/DECISIONS.md)

## What's here

| Path | What it is |
| --- | --- |
| `apps/web` | Web app (Next.js) |
| `apps/ios` | iPhone app (Expo, React Native, native iOS navigation) |
| `packages/brand` | Colour, type and motion tokens, the mark, icons, book covers |
| `packages/catalogue` | Books and folktales, read-along sentence splitting |
| `supabase/schema.sql` | Database for accounts, library, reading position, simulated purchases |
| `docs/narration` | How to record the folktales |

## Run it

Needs Node 20 or newer.

```bash
npm install
```

Web app, at http://localhost:3200:

```bash
npm run web
```

iPhone app: install **Expo Go** from the App Store, then run this and scan the
QR code with the iPhone camera (phone and computer on the same Wi-Fi):

```bash
npm run ios
```

## Status

Milestone 1 (foundations) is in. Both apps have language onboarding, Home, book
pages, a reader, Search, Library and Tonight. Progress is saved on the device.

Next: accounts and sync (Supabase), then audio, read-along and offline
downloads once narration is recorded. In this test build, purchases are
simulated and sample books have only their opening chapter.
