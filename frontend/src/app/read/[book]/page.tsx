import { notFound } from "next/navigation";
import { readable } from "@/features/reader/shelf";
import { Reader } from "@/features/reader/reader";

export default async function ReadPage({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  if (!Object.hasOwn(readable, book)) notFound();
  return <Reader id={book} title={readable[book]} key={book} />;
}
