import { notFound } from "next/navigation";
import { characters } from "@/features/library/catalog";
import { CharacterChat } from "@/features/chat/character-chat";

export default async function ChatPage({ params }: { params: Promise<{ character: string }> }) {
  const { character: id } = await params;
  const character = characters.find((item) => item.id === id);
  if (!character) notFound();
  return <CharacterChat character={character} key={character.id} />;
}
