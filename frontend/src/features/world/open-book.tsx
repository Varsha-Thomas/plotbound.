"use client";

import Link from "next/link";
import { useState } from "react";
import type { Book, Passage } from "@/features/library/catalog";

export function OpenBook({ book, passage, speaker, read, onRead }: { book: Book; passage: Passage; speaker: string; read: boolean; onRead: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <figure className={"folio" + (open ? " is-open" : "")}>
      <figcaption>{speaker} marks a page for you</figcaption>
      <div className="folio-stage">
        <div className="folio-page" inert={!open}>
          <p className="folio-chapter">{passage.chapter}</p>
          {passage.lines.map((line) => <blockquote key={line}>{line}</blockquote>)}
          <p className="folio-question">{passage.question}</p>
          {read
            ? <p className="turns">Page read. New conversations are open.</p>
            : <button type="button" className="button primary full-width unlock" onClick={onRead}>I’ve read it — tell me more</button>}
        </div>
        <button type="button" className="folio-cover" onClick={() => setOpen(true)} tabIndex={open ? -1 : 0} aria-hidden={open}>
          <span>{book.title}</span>
          <small>Open the book</small>
        </button>
      </div>
      <div className="folio-actions">
        {open && <button type="button" className="text-button" onClick={() => setOpen(false)}>Close the book</button>}
        <Link className="text-button" href={"/read/" + book.id}>Read the whole novel</Link>
      </div>
    </figure>
  );
}
