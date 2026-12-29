/** Books whose full text ships in public/books, keyed by the file name. */
export const readable: Record<string, string> = {
  pride: "Pride and Prejudice",
  wuthering: "Wuthering Heights",
  dracula: "Dracula",
  jane: "Jane Eyre",
  women: "Little Women",
  sherlock: "The Adventures of Sherlock Holmes",
  dorian: "The Picture of Dorian Gray",
  emma: "Emma",
  frankenstein: "Frankenstein",
  alice: "Alice's Adventures in Wonderland",
  anne: "Anne of Green Gables",
  carol: "A Christmas Carol",
  secret: "The Secret Garden",
  sawyer: "The Adventures of Tom Sawyer",
  meditations: "Meditations",
};

export const readId = (title: string) => Object.keys(readable).find((id) => readable[id] === title);
