export type Character = {
  id: string;
  name: string;
  role: string;
  description: string;
  traits: readonly string[];
  portrait: "detective" | "witness";
  introduction: string;
};

export const story = {
  id: "speckled-band",
  title: "The Adventure of the Speckled Band",
  author: "Arthur Conan Doyle",
  year: 1892,
  genre: "Mystery",
  description:
    "An unexplained death. A terrified visitor. A clue that makes no sense. Enter a classic detective story through the people who lived it.",
  source: "https://www.gutenberg.org/ebooks/1661",
} as const;

export const characters: readonly Character[] = [
  {
    id: "sherlock",
    name: "Sherlock Holmes",
    role: "The detective",
    description:
      "An analytical mind with an eye for the details everyone else overlooks.",
    traits: ["Observant", "Logical", "Curious"],
    portrait: "detective",
    introduction:
      "What others call coincidence, I call an invitation to look more closely.",
  },
  {
    id: "helen",
    name: "Helen Stoner",
    role: "The witness",
    description:
      "A young woman seeking the truth behind the unexplained events in her family home.",
    traits: ["Perceptive", "Resolute", "Cautious"],
    portrait: "witness",
    introduction:
      "There is something about that house I cannot explain. I need someone to listen.",
  },
];
