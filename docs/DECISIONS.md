# Decisions

Short records of choices made for the Àlọ́ test build, newest first.

## 2026-12-09 · Test build scope
From the PRD's open questions: purchases are simulated (no payment provider, no
revenue split yet), there are no child profiles, and data saver audio is in.

## 2026-12-09 · Expo for iOS, Next.js for the web, one Supabase backend
- **iOS: Expo (React Native) with Expo Router and native stack and tab
  navigation**, so screens use real iOS large titles, tab bar and sheets. It can be
  tested on an iPhone with Expo Go without a Mac; TestFlight builds use EAS.
  Native SwiftUI would feel slightly more native but needs Xcode on a Mac for
  every build, which this project's cloud workflow can't run.
- **Web: Next.js**, the same stack as the portfolio and LearnAble.
- **Supabase** for accounts, the library and the shared reading position.
- Shared code lives in `packages/`: `@alo/brand` (tokens, mark, covers) and
  `@alo/catalogue` (books and texts).

## 2026-12-09 · Catalogue in code for the test build
Books, chapters and texts ship in `@alo/catalogue`, so both apps work offline
and without a content backend. The database holds only per-reader data. A
content table moves to Supabase when real licensed books arrive.

## 2026-12-09 · A genuine folktale replaces an invented one
The concept's "Why the Moon Stays Up" was invented and labelled Igbo. The build
uses the traditional Efik story "Why the Sun and the Moon Live in the Sky"
instead, retold in new words, so the folktale series only carries real tales.

## 2026-12-09 · Recorded narration, no synthetic voices
Per the PRD. Scripts and recording guidance: `docs/narration/README.md`.
