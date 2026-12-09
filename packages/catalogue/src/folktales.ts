import type { Book } from "./types";

/**
 * Àlọ́ Folktales. Traditional stories, retold in new words for Àlọ́.
 * These texts are also the narration scripts (see docs/narration).
 */

export const ijapa: Book = {
  id: "ijapa-and-the-sky-feast",
  title: "Ìjàpá and the Sky Feast",
  author: "Yoruba folktale",
  kind: "folktale",
  series: { name: "Àlọ́ Folktales", number: 1 },
  coverKey: "ijapa",
  languages: ["en"],
  genre: "Folktale",
  description:
    "The birds are invited to a feast in the sky, and Ìjàpá the tortoise talks his way into going with them. A story about clever words, and what greed costs.",
  sample: false,
  chapters: [
    {
      id: "ijapa-1", n: 1, title: "The Invitation", free: true,
      paragraphs: [
        "Long ago, when animals still talked to one another, the people of the sky sent word to every bird in the forest. There would be a great feast above the clouds, with yam and pepper soup and palm wine, and every bird was welcome.",
        "Ìjàpá the tortoise heard the news from under a cocoyam leaf. He had not eaten properly for three days, and the thought of pepper soup made him dizzy.",
        "“I am going to that feast,” he said.",
        "“You?” laughed the hawk. “You have no wings. You can barely climb a mound of earth.”",
        "The other birds laughed too. Ìjàpá laughed with them, because Ìjàpá always laughed when he was planning something.",
      ],
    },
    {
      id: "ijapa-2", n: 2, title: "A Coat of Many Feathers", free: true,
      paragraphs: [
        "That evening Ìjàpá went from nest to nest. He praised the parrot's colours and the weaverbird's skill. He told the hornbill that his voice was the finest in the forest.",
        "“Friends,” he said, “I do not ask for much. Lend me one feather each, only one, and I will carry your greetings to the people of the sky.”",
        "His words were so sweet that every bird gave him a feather. By morning he had a coat of every colour, and he flapped his new wings until he rose, wobbling, into the air.",
      ],
    },
    {
      id: "ijapa-3", n: 3, title: "All of You", free: true,
      paragraphs: [
        "As they flew, Ìjàpá had another idea. “In the sky,” he told the birds, “guests take new names. It is the custom. I will be called All of You.”",
        "The birds shrugged and chose names of their own. When they arrived, the people of the sky set out the food and said, “Welcome. This feast is for all of you.”",
        "“Did you hear?” said Ìjàpá. “It is for All of You, and that is my name.”",
        "And he ate. He ate the yam and the soup and the fish and the fruit, while the birds watched with empty stomachs and growing anger.",
      ],
    },
    {
      id: "ijapa-4", n: 4, title: "Why the Tortoise's Shell Is Cracked", free: true,
      paragraphs: [
        "When the feast was over, each bird took back its feather, one by one, until Ìjàpá stood on the edge of the sky as bare as he was born.",
        "“Please,” he called down to his wife, “bring out every soft thing in the house, so I can land on it.”",
        "But the parrot, still angry, flew down first and told her to bring out hoes and cooking pots and stones. Ìjàpá jumped, and fell, and fell, and landed on the hard things with a great crack.",
        "His shell broke into many pieces. A healer patched it together as well as she could, and that is why, to this day, the tortoise's shell is a patchwork of cracks.",
        "And that is why the old people say: sweet words may carry you high, but greed will always bring you down.",
      ],
    },
  ],
};

export const sunAndMoon: Book = {
  id: "why-the-sun-and-the-moon-live-in-the-sky",
  title: "Why the Sun and the Moon Live in the Sky",
  author: "Efik folktale",
  kind: "folktale",
  series: { name: "Àlọ́ Folktales", number: 2 },
  coverKey: "sun-and-moon",
  languages: ["en"],
  genre: "Folktale",
  description:
    "The Sun and his wife the Moon build a house big enough for their friend Water. When Water comes to visit, the house is not as big as they thought.",
  sample: false,
  chapters: [
    {
      id: "sun-1", n: 1, title: "Two Friends", free: true,
      paragraphs: [
        "In the beginning, the Sun and the Water were the best of friends, and both of them lived on the earth.",
        "The Sun often visited the Water, but the Water never visited the Sun. One day the Sun asked why.",
        "“Your house is not big enough,” said the Water. “If I come, I must bring all my people, and they would push you out of your own home.”",
      ],
    },
    {
      id: "sun-2", n: 2, title: "The Big House", free: true,
      paragraphs: [
        "So the Sun went home to his wife, the Moon, and together they built the biggest compound anyone had ever seen.",
        "When it was finished, they invited the Water. The Water came flowing through the gate with fish and crabs and every creature that lives in rivers and seas.",
        "“May my people come in?” the Water asked. “Of course,” said the Sun. So they came, and the water rose to the Sun's knees, then to his waist.",
      ],
    },
    {
      id: "sun-3", n: 3, title: "Into the Sky", free: true,
      paragraphs: [
        "“Shall more of my people come in?” asked the Water. The Sun and the Moon did not want to be rude, so they said yes.",
        "The water rose to the top of the walls, and the Sun and the Moon climbed onto the roof. Still the Water's people kept coming, until the roof was covered too.",
        "With nowhere else to go, the Sun and the Moon went up into the sky. They have lived there ever since, looking down on their old friend the Water.",
      ],
    },
  ],
};

export const folktales = [ijapa, sunAndMoon];
