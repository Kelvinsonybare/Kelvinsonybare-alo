import type { Book, Chapter } from "./types";

/**
 * Sample books for the test build. Titles, authors and openings are invented
 * for Àlọ́; each has a short opening chapter so the reader can be tested.
 */
const chapters = (titles: string[], opening: string[], free = 3): Chapter[] =>
  titles.map((title, i) => ({
    id: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${i + 1}`,
    n: i + 1,
    title,
    free: i < free,
    paragraphs: i === 0 ? opening : undefined,
  }));

export const books: Book[] = [
  {
    id: "salt-for-the-river", title: "Salt for the River", author: "Chidinma Okafor", kind: "book",
    coverKey: "salt", languages: ["en", "ig"], genre: "Literary fiction", pages: 312, priceNaira: 1500, sample: true,
    description: "Ụzọ is twelve when her grandmother asks for one last thing: a handful of salt, poured into the Niger at Onitsha. Nobody will tell her why.",
    chapters: chapters(["The Request", "Onitsha Market", "What the Ferryman Said", "Night Bus"], [
      "Grandmother asked for salt on a Tuesday, which was strange, because nobody in our house cooked on Tuesdays.",
      "“Not for the pot,” she said, when I brought the tin. “For the river.” Then she closed her eyes, and that was all she would say about it until the rains came.",
    ]),
  },
  {
    id: "the-last-danfo-home", title: "The Last Danfo Home", author: "Túndé Bákàrè", kind: "book",
    coverKey: "danfo", languages: ["en", "pcm"], genre: "Novel", pages: 248, priceNaira: 1200, sample: true,
    description: "One night, one yellow bus, and eleven passengers between Oshodi and Ikorodu, each carrying something they can't put down.",
    chapters: chapters(["Oshodi, 11:40 pm", "The Conductor", "Ketu", "Mile 12", "Ikorodu"], [
      "The conductor banged twice on the roof and shouted the only word that mattered at that hour: “Ikorodu!”",
      "Eleven of us climbed in. None of us looked at each other, the way you don't, at night, in Lagos, when everyone is too tired to be anyone at all.",
    ]),
  },
  {
    id: "harmattan-letters", title: "Harmattan Letters", author: "Amina Bello", kind: "book",
    coverKey: "harmattan", languages: ["en", "ha"], genre: "Epistolary fiction", pages: 196, priceNaira: 1000, sample: true,
    description: "Letters between two sisters, one in Kano and one in London, across a single dusty season.",
    chapters: chapters(["Kano, January", "London, January", "Kano, February"], [
      "Dear Hadiza, the dust has come early this year. The sky is the colour of weak tea and Baba says it will not lift until the wedding.",
    ]),
  },
  {
    id: "children-of-the-lagoon", title: "Children of the Lagoon", author: "Efe Odukoya", kind: "book",
    coverKey: "lagoon", languages: ["en"], genre: "Novel", pages: 344, priceNaira: 1800, sample: true,
    description: "Three friends grow up on the water in a stilt community, and one summer decides who stays and who leaves.",
    chapters: chapters(["Low Tide", "The Canoe Race", "Rain"], [
      "We learned to paddle before we learned to read. On the lagoon, that was the right order.",
    ]),
  },
  {
    id: "a-kola-for-the-stranger", title: "A Kola for the Stranger", author: "Ifeoma Nduka", kind: "book",
    coverKey: "kola", languages: ["en", "ig"], genre: "Short stories", pages: 168, priceNaira: 900, sample: true,
    description: "Nine stories about welcome: who gets it, who gives it, and what it costs.",
    chapters: chapters(["A Kola for the Stranger", "The Tenant", "Homecoming"], [
      "When a stranger comes to the compound, my father says, you break kola first and ask questions after.",
    ]),
  },
  {
    id: "okada-physics", title: "Okada Physics", author: "Seun Adébáyọ̀", kind: "book",
    coverKey: "okada", languages: ["en"], genre: "Essays", pages: 142, priceNaira: 800, sample: true,
    description: "Short, funny essays on the science hiding in everyday Nigerian life, from okada corners to generator hum.",
    chapters: chapters(["The Corner", "Generator Hum", "Why Jollof Burns"], [
      "Every okada rider in Lagos is a physicist. They just don't charge for the lectures.",
    ]),
  },
];
