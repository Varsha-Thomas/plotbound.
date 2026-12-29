import { bookOf, type Character } from "@/features/library/catalog";

/** Typographic cameo. Replace the initial with commissioned art when available. */
export function Portrait({ character, className = "" }: { character: Character; className?: string }) {
  const initial = character.name.replace("Mr. ", "").replace("Dr. ", "").replace("Lord ", "").charAt(0);
  return <span className={"cameo cameo-" + bookOf(character.bookId).look + " " + className} aria-hidden="true"><span>{initial}</span></span>;
}
