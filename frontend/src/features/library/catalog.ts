export type World = "pride" | "wuthering";

export type Book = {
  id: World;
  title: string;
  author: string;
  year: number;
  genres: readonly string[];
  mood: string;
  description: string;
  skill: string;
  source: string;
  where: string;
  people: readonly (readonly [name: string, note: string])[];
};

export type Passage = { chapter: string; lines: readonly string[]; question: string };

export type Character = {
  id: string;
  bookId: World;
  name: string;
  role: string;
  description: string;
  traits: readonly string[];
  introduction: string;
  prompts: readonly string[];
  /** Stored word for word from the public-domain text. Never AI-generated. */
  passage: Passage;
};

export const books: readonly Book[] = [
  {
    id: "pride",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    year: 1813,
    genres: ["Romance"],
    mood: "Candlelit ballrooms and first impressions",
    description: "A proud man, a sharp-witted woman and a remark that was never meant to be overheard.",
    skill: "Perspective-taking and communication",
    source: "https://www.gutenberg.org/ebooks/1342",
    where: "Chapters 1–5. The Meryton ball has just ended. A rich new neighbour, Mr. Bingley, has brought his friend Mr. Darcy.",
    people: [["Elizabeth Bennet", "second of five sisters"], ["Jane Bennet", "her elder sister, who danced twice with Bingley"], ["Mr. Bingley", "cheerful and newly arrived"], ["Mr. Darcy", "his proud-seeming friend"]],
  },
  {
    id: "wuthering",
    title: "Wuthering Heights",
    author: "Emily Brontë",
    year: 1847,
    genres: ["Romance", "Gothic"],
    mood: "Wind, moorland and a house that remembers",
    description: "Two children against a cruel household, on moors where nothing is ever quite forgotten.",
    skill: "Emotional awareness and critical thinking",
    source: "https://www.gutenberg.org/ebooks/768",
    where: "Early chapters. Old Mr. Earnshaw has died and his son Hindley now rules Wuthering Heights.",
    people: [["Catherine Earnshaw", "daughter of the house"], ["Heathcliff", "taken in as a child by her father"], ["Hindley Earnshaw", "her brother, now the master"], ["Nelly Dean", "a servant who grew up beside them"]],
  },
];

export const characters: readonly Character[] = [
  {
    id: "elizabeth",
    bookId: "pride",
    name: "Elizabeth Bennet",
    role: "The quick wit",
    description: "Playful, observant and very sure of her first impressions.",
    traits: ["Witty", "Candid", "Spirited"],
    introduction: "I dearly love to laugh, and tonight a certain gentleman has given me reason.",
    prompts: ["What happened at the ball?", "How do you judge a person?", "What do you think of Mr. Darcy?"],
    passage: {
      chapter: "Chapter 5",
      lines: ["“That is very true,” replied Elizabeth, “and I could easily forgive his pride, if he had not mortified mine.”"],
      question: "Is she judging his pride, or protecting her own?",
    },
  },
  {
    id: "darcy",
    bookId: "pride",
    name: "Mr. Darcy",
    role: "The reserved gentleman",
    description: "Exact, private and easily mistaken for cold.",
    traits: ["Reserved", "Principled", "Proud"],
    introduction: "I am not at my ease among strangers. You may ask what you like.",
    prompts: ["Why do you not dance?", "What do people misunderstand about you?", "What did you make of Elizabeth?"],
    passage: {
      chapter: "Chapter 3",
      lines: ["“She is tolerable; but not handsome enough to tempt me; and I am in no humour at present to give consequence to young ladies who are slighted by other men.”"],
      question: "What would you feel if you had overheard this?",
    },
  },
  {
    id: "catherine",
    bookId: "wuthering",
    name: "Catherine Earnshaw",
    role: "The wild heart",
    description: "Fierce, restless and happiest out on the moors.",
    traits: ["Headstrong", "Vivid", "Loyal"],
    introduction: "They would have me sit still and be good. Would you?",
    prompts: ["What is it like at home now?", "Where do you go on the moors?", "What is Heathcliff to you?"],
    passage: {
      chapter: "Chapter 3",
      lines: ["“I wish my father were back again. Hindley is a detestable substitute—his conduct to Heathcliff is atrocious—H. and I are going to rebel—we took our initiatory step this evening.”"],
      question: "What might rebelling cost two children in that house?",
    },
  },
  {
    id: "heathcliff",
    bookId: "wuthering",
    name: "Heathcliff",
    role: "The outsider",
    description: "Watchful, wounded and slow to forgive.",
    traits: ["Guarded", "Intense", "Enduring"],
    introduction: "You want to talk to me? Most in this house would rather not.",
    prompts: ["Why are you angry?", "Who do you trust?", "Tell me about Catherine."],
    passage: {
      chapter: "Chapter 7",
      lines: ["“I’m trying to settle how I shall pay Hindley back. I don’t care how long I wait, if I can only do it at last. I hope he will not die before I do!”"],
      question: "Is this justice, or the start of something worse?",
    },
  },
];

export const bookOf = (id: World) => books.find((book) => book.id === id)!;
export const castOf = (id: World) => characters.filter((character) => character.bookId === id);

export const genres = ["All", "Romance", "Gothic", "Mystery", "Adventure", "Fantasy", "Coming of age", "Self-help"] as const;
export type Genre = (typeof genres)[number];

/** Listed in the library but not yet playable: no characters or passages. */
export const upcoming: readonly { title: string; author: string; genres: readonly string[] }[] = [
  { title: "Jane Eyre", author: "Charlotte Brontë", genres: ["Romance", "Gothic"] },
  { title: "Little Women", author: "Louisa May Alcott", genres: ["Coming of age"] },
  { title: "The Picture of Dorian Gray", author: "Oscar Wilde", genres: ["Gothic"] },
  { title: "The Adventures of Sherlock Holmes", author: "Arthur Conan Doyle", genres: ["Mystery"] },
  { title: "Frankenstein", author: "Mary Shelley", genres: ["Gothic"] },
  { title: "Dracula", author: "Bram Stoker", genres: ["Gothic", "Adventure"] },
  { title: "Great Expectations", author: "Charles Dickens", genres: ["Coming of age"] },
  { title: "Alice's Adventures in Wonderland", author: "Lewis Carroll", genres: ["Fantasy", "Adventure"] },
  { title: "Anne of Green Gables", author: "L. M. Montgomery", genres: ["Coming of age"] },
  { title: "The Secret Garden", author: "Frances Hodgson Burnett", genres: ["Coming of age"] },
  { title: "Emma", author: "Jane Austen", genres: ["Romance"] },
  { title: "A Christmas Carol", author: "Charles Dickens", genres: ["Fantasy"] },
  { title: "The Adventures of Tom Sawyer", author: "Mark Twain", genres: ["Adventure", "Coming of age"] },
  { title: "How to Live on 24 Hours a Day", author: "Arnold Bennett", genres: ["Self-help"] },
  { title: "Meditations", author: "Marcus Aurelius", genres: ["Self-help"] },
];
