# Human UI/UX: the checklist every Àlọ́ screen passes

Àlọ́ should feel made by people who read, not generated. Before a screen is
merged, it is checked against this list. Sources: the PRD's UX principles and the
Àlọ́ brand guidelines v1.0 (pages 13 and 15).

## Never
- Glows, outer shadows on text, gradients behind content, starfields, blurred halos.
- A centred logo with a slogan as a screen's main content (outside the first launch).
- Pill chips as decoration. Chips only where a real filter or choice exists.
- Generated-looking patterns as artwork. Covers are composed one by one.
- Slogans as labels ("Unlock a world of stories!"). Labels say what happens.
- Emoji as icons.
- Dropping Yorùbá, Igbo or Hausa tone marks or dot-below letters, anywhere.

## Always
- **Native first.** iOS: large titles, grouped inset lists, segmented controls,
  system switches, sheets and the system tab bar. Web: real links and buttons,
  a left sidebar on wide screens, a bottom bar on phones, visible focus.
- **Content leads.** Covers, titles and narrators carry the screen.
- **Plain words.** "Continue with 3 languages." "Offline. Downloaded books still work."
- **Show the cost** before the tap: file size, price, time left.
- **One position.** Page and player agree to the sentence.
- **Real density.** Chapter lists, sizes, durations, progress, as a real app has.
- **Covers look like books.** 3 px corners, a spine shadow, real cover typography.

## Accessibility (WCAG 2.2 AA)
- Contrast checked for every text and control, in light and dark.
- Dynamic Type / browser zoom to 200% without losing content.
- Every control labelled for VoiceOver and screen readers; covers have alt text.
- Touch targets at least 44 × 44.
- Read-along never relies on colour alone: the current word is also underlined.
- Reduced motion removes decorative movement.

## Type and colour
Fraunces for stories and titles, Inter for the interface (tokens in
`packages/brand/src/tokens.ts`). Mostly paper and sand; moon is precious (the
mark and the read-along highlight); clay is the only colour for actions; palm
means offline, downloaded or free.

## Yorùbá marks
Test every font with `ẹ́ ọ́ ẹ̀ ọ̀`. Known issues found while designing:
Fraunces cannot stack marks at all, Inter drops the acute on `ẹ́`, and CSS
`text-transform: uppercase` drops stacked marks. Use literal capitals, and place
marks in code where a font fails.
