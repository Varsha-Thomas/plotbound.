"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

type Book = { title: string; author: string; edition: string; chapters: [string, number][]; pages: string[][] };

const placeKey = (id: string) => "plotbound:read:v1:" + id;

export function Reader({ id, title }: { id: string; title: string }) {
  const [book, setBook] = useState<Book | null>(null);
  const [page, setPage] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/books/" + id + ".json")
      .then((response) => response.ok ? response.json() : Promise.reject(new Error()))
      .then((data: Book) => {
        if (!live) return;
        let saved = 0;
        try { saved = Number(localStorage.getItem(placeKey(id))) || 0; } catch { /* Start at the beginning. */ }
        setPage(Math.min(Math.max(Math.trunc(saved), 0), data.pages.length - 1));
        setBook(data);
      })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [id]);

  function turn(next: number) {
    if (!book) return;
    const target = Math.min(Math.max(next, 0), book.pages.length - 1);
    setPage(target);
    try { localStorage.setItem(placeKey(id), String(target)); } catch { /* The place is only a convenience. */ }
    window.scrollTo({ top: 0 });
  }

  const chapter = book?.chapters.findLast(([, start]) => start <= page);

  return (
    <>
      <header className="header">
        <Link href="/" className="wordmark" aria-label="Plotbound home"><Icon name="book"/>plotbound<span>.</span></Link>
        <Link className="quiet-link" href="/#library">The library <Icon name="chevron"/></Link>
      </header>
      <main className="reader">
        <h1>{title}</h1>
        {failed && <p role="alert">This book could not be loaded. Check your connection and reload the page.</p>}
        {!book && !failed && <p role="status">Opening the book…</p>}
        {book && <>
          <p className="reader-by">{book.author}</p>
          {book.chapters.length > 0 && (
            <select aria-label="Jump to chapter" value={chapter ? String(chapter[1]) : ""} onChange={(event) => turn(Number(event.target.value))}>
              {!chapter && <option value="">Opening pages</option>}
              {book.chapters.map(([label, start], index) => <option key={index} value={start}>{label}</option>)}
            </select>
          )}
          <article aria-label={"Page " + (page + 1)}>
            {book.pages[page].map((text, index) => text.startsWith("## ") ? <h2 key={index}>{text.slice(3)}</h2> : <p key={index}>{text}</p>)}
          </article>
          <nav className="reader-turn" aria-label="Pages">
            <button type="button" className="button secondary" onClick={() => turn(page - 1)} disabled={page === 0}>Previous</button>
            <span>Page {page + 1} of {book.pages.length}</span>
            <button type="button" className="button secondary" onClick={() => turn(page + 1)} disabled={page === book.pages.length - 1}>Next</button>
          </nav>
          <p className="reader-note">{book.edition}. Converted automatically, so layout slips are possible.</p>
        </>}
      </main>
    </>
  );
}
