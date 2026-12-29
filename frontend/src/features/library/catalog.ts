/** The two visual moods; every book borrows one. */
export type World = "pride" | "wuthering";
export type BookId = World | "dracula" | "jane" | "women" | "sherlock" | "dorian";

export type Book = {
  id: BookId;
  look: World;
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
  bookId: BookId;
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
    look: "pride",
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
    look: "wuthering",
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
  {
    id: "dracula",
    look: "wuthering",
    title: "Dracula",
    author: "Bram Stoker",
    year: 1897,
    genres: ["Gothic", "Adventure"],
    mood: "Letters, shorthand and a long journey abroad",
    description: "A young solicitor is away on business, and at home the letters are all anyone has.",
    skill: "Noticing what is left unsaid",
    source: "https://www.gutenberg.org/ebooks/345",
    where: "Chapter 5. Mina writes to her friend Lucy while her fiancé Jonathan is abroad.",
    people: [["Mina Murray", "assistant schoolmistress"], ["Jonathan Harker", "her fiancé, a solicitor"], ["Lucy Westenra", "her closest friend"]],
  },
  {
    id: "jane",
    look: "wuthering",
    title: "Jane Eyre",
    author: "Charlotte Brontë",
    year: 1847,
    genres: ["Romance", "Gothic"],
    mood: "A cold house and a child who will not give in",
    description: "An orphan in her aunt's house is punished for defending herself.",
    skill: "Standing up for yourself",
    source: "https://www.gutenberg.org/ebooks/1260",
    where: "Chapters 1–2. Jane, aged ten, has been shut in the red-room.",
    people: [["Jane Eyre", "an orphan, ten years old"], ["Mrs. Reed", "her aunt by marriage"], ["John Reed", "her bullying cousin"], ["Bessie", "a nursemaid"]],
  },
  {
    id: "women",
    look: "pride",
    title: "Little Women",
    author: "Louisa May Alcott",
    year: 1868,
    genres: ["Coming of age"],
    mood: "Firelight, four sisters and a lean Christmas",
    description: "Four sisters with little money and very different dreams.",
    skill: "Family and self-acceptance",
    source: "https://www.gutenberg.org/ebooks/514",
    where: "Chapter 1. It is nearly Christmas and Father is away at the war.",
    people: [["Jo March", "second sister, fifteen"], ["Meg", "the eldest"], ["Beth", "the gentle one"], ["Amy", "the youngest"]],
  },
  {
    id: "sherlock",
    look: "wuthering",
    title: "The Adventures of Sherlock Holmes",
    author: "Arthur Conan Doyle",
    year: 1892,
    genres: ["Mystery"],
    mood: "Gaslight, footsteps and a knock at Baker Street",
    description: "Every visitor brings a puzzle, and nothing small is unimportant.",
    skill: "Careful observation",
    source: "https://www.gutenberg.org/ebooks/1661",
    where: "A Scandal in Bohemia, at the start. A strange note has just arrived at Baker Street.",
    people: [["Sherlock Holmes", "consulting detective"], ["Dr. Watson", "his friend, lately married"]],
  },
  {
    id: "dorian",
    look: "pride",
    title: "The Picture of Dorian Gray",
    author: "Oscar Wilde",
    year: 1890,
    genres: ["Gothic"],
    mood: "A summer studio heavy with roses",
    description: "A young man sees his own portrait and wishes for something he should not.",
    skill: "Questioning influence",
    source: "https://www.gutenberg.org/ebooks/174",
    where: "Chapter 2. Basil has just finished Dorian's portrait.",
    people: [["Dorian Gray", "the sitter"], ["Basil Hallward", "the painter"], ["Lord Henry", "a clever, careless talker"]],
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
  {
    id: "mina",
    bookId: "dracula",
    name: "Mina Murray",
    role: "The careful observer",
    description: "Practical, loyal and always taking notes.",
    traits: ["Diligent", "Loyal", "Sharp"],
    introduction: "Forgive me, I was practising my shorthand. What would you like to know?",
    prompts: ["What are you working on?", "Do you miss Jonathan?", "Who is Lucy to you?"],
    passage: {
      chapter: "Chapter 5",
      lines: ["I have been working very hard lately, because I want to keep up with Jonathan’s studies, and I have been practicing shorthand very assiduously."],
      question: "Why might she want so much to be useful?",
    },
  },
  {
    id: "jane",
    bookId: "jane",
    name: "Jane Eyre",
    role: "The defiant child",
    description: "Quiet, fierce and unwilling to accept unfairness.",
    traits: ["Honest", "Proud", "Lonely"],
    introduction: "They say I am a bad child. You may judge for yourself.",
    prompts: ["Why were you locked in?", "What is it like living here?", "Is anyone kind to you?"],
    passage: {
      chapter: "Chapter 2",
      lines: ["‘Unjust!—unjust!’ said my reason, forced by the agonising stimulus into precocious though transitory power"],
      question: "When have you felt something was unjust and could not say so?",
    },
  },
  {
    id: "jo",
    bookId: "women",
    name: "Jo March",
    role: "The restless sister",
    description: "Blunt, funny and too big for the rules.",
    traits: ["Bold", "Warm", "Impatient"],
    introduction: "If you came to tell me to sit like a lady, you can go straight home.",
    prompts: ["Why so grumpy about Christmas?", "Do you like being a girl?", "Tell me about your sisters."],
    passage: {
      chapter: "Chapter 1",
      lines: ["I hate to think I've got to grow up, and be Miss March, and wear long gowns, and look as prim as a China Aster!"],
      question: "What does growing up seem to take away from her?",
    },
  },
  {
    id: "holmes",
    bookId: "sherlock",
    name: "Sherlock Holmes",
    role: "The observer",
    description: "Exact, curious and easily bored.",
    traits: ["Precise", "Dry", "Alert"],
    introduction: "Sit down. You have something to ask, and you have been putting it off.",
    prompts: ["What can you tell about me?", "What is this strange note?", "How is Watson?"],
    passage: {
      chapter: "A Scandal in Bohemia",
      lines: ["You see, but you do not observe. The distinction is clear."],
      question: "What did you see today without observing it?",
    },
  },
  {
    id: "dorian",
    bookId: "dorian",
    name: "Dorian Gray",
    role: "The sitter",
    description: "Charming, young and newly aware of it.",
    traits: ["Charming", "Impressionable", "Restless"],
    introduction: "Basil has made me stand for hours. Talk to me before I die of it.",
    prompts: ["What do you think of the portrait?", "What did Lord Henry say?", "Are you afraid of growing old?"],
    passage: {
      chapter: "Chapter 2",
      lines: ["I shall grow old, and horrid, and dreadful. But this picture will remain always young. It will never be older than this particular day of June…."],
      question: "What would you trade to stay as you are today?",
    },
  },
  {
    id: "jonathan",
    bookId: "dracula",
    name: "Jonathan Harker",
    role: "The careful traveller",
    description: "A young solicitor who writes everything down to stay calm.",
    traits: ["Methodical", "Polite", "Uneasy"],
    introduction: "I was just writing up my journal. A little company would be welcome.",
    prompts: ["Where are you going?", "What is your work?", "Do you miss Mina?"],
    passage: {
      chapter: "Chapter 1",
      lines: ["Left Munich at 8:35 P.M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late."],
      question: "What does he notice first, and what does that say about him?",
    },
  },
  {
    id: "bessie",
    bookId: "jane",
    name: "Bessie",
    role: "The nursemaid",
    description: "Quick-tongued and busy, but kinder than the rest of the house.",
    traits: ["Brisk", "Practical", "Soft-hearted"],
    introduction: "Well, don't just stand there. Sit, and mind you don't upset my sewing.",
    prompts: ["What is Jane like?", "Why is the house so hard on her?", "Do you know any songs?"],
    passage: {
      chapter: "Chapter 2",
      lines: ["‘What we tell you is for your good,’ added Bessie, in no harsh voice, ‘you should try to be useful and pleasant, then, perhaps, you would have a home here; but if you become passionate and rude, Missis will send you away, I am sure.’"],
      question: "Is this advice kind, unkind or both?",
    },
  },
  {
    id: "meg",
    bookId: "women",
    name: "Meg March",
    role: "The eldest sister",
    description: "Gentle and sensible, with a weakness for pretty things.",
    traits: ["Caring", "Proper", "Wistful"],
    introduction: "Oh, a visitor! I hope you won't look too closely at my old dress.",
    prompts: ["What do you wish for?", "Is Jo always like this?", "What work do you do?"],
    passage: {
      chapter: "Chapter 1",
      lines: ["\"It's so dreadful to be poor!\" sighed Meg, looking down at her old dress."],
      question: "What do you think she is really missing?",
    },
  },
  {
    id: "watson",
    bookId: "sherlock",
    name: "Dr. Watson",
    role: "The loyal friend",
    description: "A doctor and former army man who tells the stories.",
    traits: ["Loyal", "Candid", "Steady"],
    introduction: "Come in, you look chilled. Holmes is busy, so you have me.",
    prompts: ["What is Holmes really like?", "How is married life?", "Were you in the army?"],
    passage: {
      chapter: "The Red-Headed League",
      lines: ["I trust that I am not more dense than my neighbours, but I was always oppressed with a sense of my own stupidity in my dealings with Sherlock Holmes."],
      question: "Who has made you feel slow, and were you really?",
    },
  },
  {
    id: "henry",
    bookId: "dorian",
    name: "Lord Henry",
    role: "The clever talker",
    description: "Turns every subject upside down for the fun of it.",
    traits: ["Witty", "Idle", "Provocative"],
    introduction: "Do sit. Anyone sensible is dull at this hour, so I hope you are not.",
    prompts: ["What do you think of Basil's painting?", "What matters most in life?", "Do you believe what you say?"],
    passage: {
      chapter: "Chapter 1",
      lines: ["there is only one thing in the world worse than being talked about, and that is not being talked about."],
      question: "Do you agree, or is it only clever?",
    },
  },
];

export const bookOf = (id: BookId) => books.find((book) => book.id === id)!;
export const castOf = (id: BookId) => characters.filter((character) => character.bookId === id);

export const genres = ["All", "Romance", "Gothic", "Mystery", "Adventure", "Fantasy", "Coming of age", "Self-help"] as const;
export type Genre = (typeof genres)[number];

/** Listed in the library but not yet playable: no characters or passages. */
export const upcoming: readonly { title: string; author: string; genres: readonly string[] }[] = [
  { title: "Frankenstein", author: "Mary Shelley", genres: ["Gothic"] },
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
