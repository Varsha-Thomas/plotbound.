"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Icon } from "@/components/icons";
import { Dialog } from "@/components/dialog";
import { Backdrop, useReducedMotion } from "@/features/world/backdrop";
import { Portrait } from "@/features/world/portrait";
import { tilt, untilt } from "@/components/tilt";
import { bookOf, books, castOf, characters, genres, upcoming, type Character, type Genre, type World } from "./catalog";
import { defaultPreferences, parsePreferences, selectCharacter, SHELF_KEY, toggleBook, type Preferences } from "./preferences";

type Overlay = { type: "character"; character: Character } | { type: "shelf" } | null;

const beats = [
  ["Meet", "Begin with a person, not a page. Ask them anything."],
  ["Wonder", "They tell you just enough to leave a question open."],
  ["Read", "Then they hand you the page where it happened."],
] as const;

export function LibraryExperience() {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [ready, setReady] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [genre, setGenre] = useState<Genre>("All");
  const [tome, setTome] = useState({ open: true, flips: 0 });
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const still = useReducedMotion();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { setPreferences(parsePreferences(localStorage.getItem(SHELF_KEY))); }
      catch { /* The experience works without persistent storage. */ }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(SHELF_KEY, JSON.stringify(preferences)); }
    catch { /* Storage may be disabled by the browser. */ }
  }, [preferences, ready]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      ScrollTrigger.create({ trigger: "#journey", start: "top top", end: "bottom bottom", onUpdate: (self) => { progress.current = self.progress; } });
      if (still) return;
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.from(element, { opacity: 0, y: 50, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 85%" } });
      });
    }, root);
    return () => context.revert();
  }, [still]);

  // Arriving from a chat via /#library: jump once the scroll triggers are in place.
  useEffect(() => {
    if (window.location.hash !== "#library") return;
    const timer = window.setTimeout(() => {
      document.getElementById("library")?.scrollIntoView({ behavior: "instant" });
      ScrollTrigger.update();
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  // Characters appear after a book is chosen, which changes the page height.
  useEffect(() => { ScrollTrigger.refresh(); }, [world, genre]);

  const matches = (item: { genres: readonly string[] }) => genre === "All" || item.genres.includes(genre);
  const shownBooks = books.filter(matches);
  const shownUpcoming = upcoming.filter(matches);

  function chooseBook(id: World) {
    setWorld(id);
    requestAnimationFrame(() => document.getElementById("cast")?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" }));
  }

  function choose(character: Character) {
    setPreferences((previous) => selectCharacter(previous, character.id));
    setOverlay({ type: "shelf" });
  }

  const chosen = characters.find((item) => item.id === preferences.characterId);

  return (
    <div ref={root} className="landing" data-world={world ?? "intro"}>
      <header className="header">
        <a className="wordmark" href="#" aria-label="Plotbound home"><Icon name="book" />plotbound<span>.</span></a>
        <nav className="nav" aria-label="Main navigation">
          <a href="#library">Library</a>
          <button type="button" className="shelf-button" onClick={() => setOverlay({ type: "shelf" })}><Icon name="bookmark" /> My shelf {preferences.savedBooks.length > 0 && <span className="shelf-dot" aria-label={preferences.savedBooks.length + " saved"} />}</button>
        </nav>
      </header>
      <main id="main-content">
        <div id="journey">
          <section className="hero" aria-labelledby="hero-heading">
            <div className="hero-copy">
            <p className="sticker">✦ your next story awaits</p>
            <h1 id="hero-heading">
              <span className="line"><span>Some stories</span></span>{" "}
              <span className="line"><span>are meant to</span></span>{" "}
              <span className="line"><span><em>be lived.</em></span></span>
            </h1>
            <p className="hero-description">Meet the people inside the classics. Question them, disagree with them, then read the moment for yourself.</p>
            <a href="#library" className="button primary">Enter the library <Icon name="arrow" /></a>
            </div>
            <div className="hero-stage">
              <Backdrop world="intro" progress={progress} controls={tome} />
              <span className="stage-hint">drag to spin the book</span>
              <span className="float-chip two">no homework vibes</span>
              <div className="stage-controls">
                <button type="button" disabled={!tome.open} onClick={() => setTome((value) => ({ ...value, flips: value.flips + 1 }))}>Turn the page</button>
                <button type="button" aria-pressed={!tome.open} onClick={() => setTome((value) => ({ ...value, open: !value.open }))}>{tome.open ? "Close the cover" : "Open the cover"}</button>
              </div>
            </div>
          </section>
          <ol className="beats">
            {beats.map(([title, text], index) => (
              <li key={title} className="beat reveal" onPointerMove={tilt} onPointerLeave={untilt}><span>{["I", "II", "III"][index]}</span><h2>{title}</h2><p>{text}</p></li>
            ))}
          </ol>
        </div>
        <section id="library" className="library" aria-labelledby="library-heading">
          <p className="eyebrow reveal">The library</p>
          <h2 id="library-heading" className="reveal">Choose a world.</h2>
          <div className="genres" role="group" aria-label="Choose a genre">
            {genres.map((item) => (
              <button type="button" key={item} aria-pressed={genre === item} onClick={() => { setGenre(item); setWorld(null); }}>{item}</button>
            ))}
          </div>
          <div className="books">
            {shownBooks.length === 0 && <p className="empty">Nothing to chat with in {genre} yet. Peek at what’s coming below.</p>}
            {shownBooks.map((book) => {
              const saved = preferences.savedBooks.includes(book.id);
              return (
                <article key={book.id} className={"book-entry reveal" + (world === book.id ? " is-selected" : "")}>
                  <button type="button" className={"book3d book3d-" + book.id} onClick={() => chooseBook(book.id)} aria-pressed={world === book.id} aria-label={"Enter " + book.title}>
                    <span className="book3d-inner">
                      <span className="book3d-front"><small>{book.author}</small><strong>{book.title}</strong><small>{book.year}</small></span>
                      <span className="book3d-spine" /><span className="book3d-pages" />
                    </span>
                  </button>
                  <p className="tags">{book.genres.map((item) => <span key={item}>{item}</span>)}</p>
                  <p className="metadata">{book.mood}</p>
                  <p className="muted">{book.description}</p>
                  <p className="metadata">Practise: {book.skill}</p>
                  <div className="book-actions">
                    <button type="button" className="button secondary" aria-pressed={saved} aria-label={(saved ? "Saved: " : "Save ") + book.title} onClick={() => setPreferences((previous) => toggleBook(previous, book.id))}><Icon name={saved ? "check" : "bookmark"} />{saved ? "Saved" : "Save"}</button>
                    <a className="text-button" href={book.source} target="_blank" rel="noreferrer">Original text</a>
                  </div>
                </article>
              );
            })}
          </div>
          {shownUpcoming.length > 0 && (
            <div className="soon">
              <h3>Coming soon <span>{shownUpcoming.length}</span></h3>
              <ul>
                {shownUpcoming.map((item) => (
                  <li key={item.title} onPointerMove={tilt} onPointerLeave={untilt}><small>{item.genres[0]}</small><strong>{item.title}</strong><small>{item.author}</small></li>
                ))}
              </ul>
            </div>
          )}
          <div id="cast" aria-live="polite">
            {world && (
              <div className="cast" key={world}>
                <div className="cast-window"><Backdrop world={world} fov={34} /><p>{bookOf(world).mood}</p></div>
                <h2>Who will you meet in <em>{bookOf(world).title}</em>?</h2>
                <div className="cast-grid">
                  {castOf(world).map((character) => (
                    <button type="button" key={character.id} className="character-card" onPointerMove={tilt} onPointerLeave={untilt} onClick={() => setOverlay({ type: "character", character })}>
                      <Portrait character={character} className="cameo-large" />
                      <span className="role">{character.role}</span>
                      <span className="character-name">{character.name}</span>
                      <span className="muted">{character.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <footer className="footer"><span>Plotbound · Version 1.0.0</span><span>Classic texts via Project Gutenberg</span><a href="#main-content">Back to top ↑</a></footer>
      {overlay?.type === "character" && (
        <Dialog title={overlay.character.name} onClose={() => setOverlay(null)}>
          <div className="profile-content">
            <Portrait character={overlay.character} className="cameo-large" />
            <p className="eyebrow">{overlay.character.role}</p>
            <h2>{overlay.character.name}</h2>
            <p className="profile-quote">{overlay.character.introduction}</p>
            <ul className="traits">{overlay.character.traits.map((trait) => <li key={trait}>{trait}</li>)}</ul>
            <Link className="button primary full-width" href={"/chat/" + overlay.character.id}>Start conversation <Icon name="arrow" /></Link>
            <button type="button" className="button secondary full-width" onClick={() => choose(overlay.character)}>Keep on my shelf</button>
          </div>
        </Dialog>
      )}
      {overlay?.type === "shelf" && (
        <Dialog title="My shelf" onClose={() => setOverlay(null)}>
          <div className="profile-content">
            <p className="eyebrow">My shelf</p>
            <h2>Your stories.</h2>
            {chosen && <p>Your selected character: <strong>{chosen.name}</strong></p>}
            {preferences.savedBooks.length === 0 && <p className="muted">Your shelf is empty. Save a book or keep a character.</p>}
            {books.filter((book) => preferences.savedBooks.includes(book.id)).map((book) => (
              <div className="shelf-item" key={book.id}>
                <h3>{book.title}</h3>
                <button type="button" className="text-button" onClick={() => setPreferences((previous) => toggleBook(previous, book.id))} aria-label={"Remove " + book.title}>Remove</button>
              </div>
            ))}
            {chosen && <Link className="button primary full-width" href={"/chat/" + chosen.id}>Continue with {chosen.name} <Icon name="arrow" /></Link>}
            <p className="note">Your shelf is saved in this browser. No account needed.</p>
          </div>
        </Dialog>
      )}
    </div>
  );
}
