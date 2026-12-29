"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Icon } from "@/components/icons";
import { Dialog } from "@/components/dialog";
import { Backdrop, useReducedMotion } from "@/features/world/backdrop";
import { Portrait } from "@/features/world/portrait";
import { tilt, untilt } from "@/components/tilt";
import { fresh, parseProgress, PROGRESS_KEY, turnsLeft, type Progress } from "@/features/chat/progress";
import { bookOf, books, castOf, characters, genres, upcoming, type Character, type BookId, type Genre } from "./catalog";
import { readId } from "@/features/reader/shelf";
import { defaultPreferences, parsePreferences, selectCharacter, SHELF_KEY, toggleBook, type Preferences } from "./preferences";

type Overlay = { type: "character"; character: Character } | { type: "shelf" } | null;

const beats = [
  ["Meet", "Begin with a person, not a page. Ask them anything."],
  ["Wonder", "They tell you just enough to leave a question open."],
  ["Read", "Then they hand you the page where it happened."],
] as const;

/** Original line artwork: an arched window with ivy, in the site's own colours. */
function RoomArt() {
  return (
    <svg className="room-art" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path d="M270 520V290C270 -50 930 -50 930 290V520Z" fill="#efecff" />
      <g fill="none" stroke="#d6cffa" strokeWidth="5">
        <path d="M270 520V290C270 -50 930 -50 930 290V520M435 80V520M600 40V520M765 80V520M270 290H930M290 180H910" />
      </g>
      {Array.from({ length: 46 }, (_, i) => {
        const left = i % 2 === 0;
        const x = (left ? 225 : 905) + ((i * 37) % 80);
        const y = 60 + ((i * 53) % 400);
        return <ellipse key={i} cx={x} cy={y} rx="15" ry="7" transform={"rotate(" + ((i * 47) % 180) + " " + x + " " + y + ")"} fill={i % 7 === 0 ? "#d9cfa4" : i % 3 === 0 ? "#a9c19a" : "#c6d8b8"} />;
      })}
    </svg>
  );
}

const extraArt: Record<Exclude<BookId, "pride" | "wuthering">, ReactNode> = {
  dracula: (<><circle cx="50" cy="30" r="18" fill="#fff" /><path d="M22 92V50L30 36V50L42 44L50 24L58 44L70 50V36L78 50V92Z" fill="#3b1220" /><path d="M46 62H54V74H46Z" fill="#ffd27a" /></>),
  jane: (<><path d="M26 92V30C26 6 74 6 74 30V92Z" fill="#fff6ee" /><path d="M50 14V92M26 52H74" stroke="#7a2e2e" strokeWidth="3" /><path d="M42 92V70C42 56 58 56 58 70V92Z" fill="#7a2e2e" /></>),
  women: (<><path d="M14 92V60H86V92Z" fill="#fff6ee" />{[28, 43, 58, 73].map((x, i) => <g key={x} fill="#8a3b12"><circle cx={x} cy={40 + i * 3} r="6" /><path d={"M" + (x - 8) + " 70L" + x + " " + (46 + i * 3) + "L" + (x + 8) + " 70Z"} /></g>)}</>),
  sherlock: (<><circle cx="42" cy="40" r="22" fill="#fff" stroke="#23304f" strokeWidth="6" /><path d="M58 56L82 82" stroke="#23304f" strokeWidth="9" strokeLinecap="round" /></>),
  dorian: (<><path d="M24 14H76V88H24Z" fill="#c99a2e" /><path d="M32 22H68V80H32Z" fill="#fff6ee" /><circle cx="50" cy="42" r="11" fill="#4c3a67" /><path d="M36 80C36 52 64 52 64 80Z" fill="#4c3a67" /></>),
};

/** Original cover pictures: a figure in a gown, and a house on the moor. */
function CoverArt({ id }: { id: BookId }) {
  return (
    <svg className="cover-art" viewBox="0 0 100 100" aria-hidden="true">
      {id === "pride" || id === "wuthering" ? (
        id === "pride" ? (
        <>
          <path d="M18 92V42C18 -2 82 -2 82 42V92Z" fill="#fff6ee" />
          <path d="M50 36C42 36 43 24 50 24S58 36 50 36ZM46 36H54L56 50C66 64 72 80 76 92H24C28 80 34 64 44 50Z" fill="#c2410c" />
          <circle cx="54" cy="23" r="4" fill="#c2410c" />
          <path d="M44 50H56" stroke="#fff6ee" strokeWidth="2.5" />
        </>
      ) : (
        <>
          <circle cx="72" cy="22" r="11" fill="#fff" />
          <path d="M28 70V46L40 32L52 46V50L66 34L80 50V70Z" fill="#23304f" />
          <path d="M70 34H75V44H70Z" fill="#23304f" />
          <path d="M34 52H40V60H34ZM62 54H68V62H62Z" fill="#ffd27a" />
          <path d="M14 76L17 52L8 42L18 48L19 34L22 49L30 40L21 56L20 76Z" fill="#23304f" />
          <path d="M0 92V76Q28 62 54 70T100 70V92Z" fill="#7d8fd1" />
        </>
        )
      ) : extraArt[id]}
    </svg>
  );
}

export function LibraryExperience() {
  const [progressByCharacter, setProgressByCharacter] = useState<Progress>({});
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [ready, setReady] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [world, setWorld] = useState<BookId | null>(null);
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

  // Real reading progress, saved by the chat page in this browser.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { setProgressByCharacter(parseProgress(localStorage.getItem(PROGRESS_KEY))); }
      catch { /* Storage may be disabled by the browser. */ }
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
  const started = characters.filter((character) => { const entry = progressByCharacter[character.id]; return entry && (entry.used > 0 || entry.level === 2); });

  function chooseBook(id: BookId) {
    setWorld(id);
    requestAnimationFrame(() => document.getElementById("cast")?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" }));
  }

  function choose(character: Character) {
    setPreferences((previous) => selectCharacter(previous, character.id));
    setOverlay({ type: "shelf" });
  }

  const chosen = characters.find((item) => item.id === preferences.characterId);

  return (
    <div ref={root} className="landing" data-world={world ? bookOf(world).look : "intro"}>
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
            <p className="sticker">Your next story awaits</p>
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
              <Link className="ask-bubble" href="/chat/heathcliff">“Why are you so angry, Heathcliff?” <b>Ask him →</b></Link>
              <div className="stage-controls">
                <button type="button" disabled={!tome.open} onClick={() => setTome((value) => ({ ...value, flips: value.flips + 1 }))}>Turn the page</button>
                <button type="button" aria-pressed={!tome.open} onClick={() => setTome((value) => ({ ...value, open: !value.open }))}>{tome.open ? "Close the cover" : "Open the cover"}</button>
              </div>
            </div>
          </section>
          <ol className="beats">
            {beats.map(([title, text], index) => (
              <li key={title} className="beat reveal" onPointerMove={tilt} onPointerLeave={untilt}><span>{["I", "II", "III"][index]}</span><h2>{title}</h2><p>{text}</p>{index === 0 && <Link className="beat-link" href="/chat/elizabeth">Start chatting <Icon name="arrow" /></Link>}</li>
            ))}
          </ol>
        </div>
        <section id="library" className="library" aria-labelledby="library-heading">
          <div className="reading">
            <div>
              <h3>{started.length ? "Pick up where you left off" : "Happy reading"}</h3>
              <p className="muted">{started.length ? "Your conversations are waiting." : "No stories started yet. Elizabeth has a ball to tell you about."}</p>
            </div>
            <ul>
              {(started.length ? started : characters.slice(0, 1)).map((character) => {
                const entry = progressByCharacter[character.id] ?? fresh;
                const left = turnsLeft(entry);
                return (
                  <li key={character.id}>
                    <Link href={"/chat/" + character.id}>
                      <Portrait character={character} className="cameo-small" />
                      <span><strong>{character.name}</strong><small>{left === 0 ? (entry.level === 1 ? "Read the page to continue" : "Conversation complete") : left + " messages left" + (entry.level === 2 ? " · page read" : "")}</small></span>
                      <Icon name="arrow" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="room">
            <RoomArt />
            <p className="room-eyebrow">The library</p>
            <h2 id="library-heading">Which story will you step into?</h2>
            <div className="shelf-scroll" tabIndex={0} role="region" aria-label="Bookshelf">
              <ul className="shelf-row">
                {shownBooks.map((book) => (
                  <li key={book.id}>
                    <button type="button" className={"cover cover-" + book.id} onClick={() => chooseBook(book.id)} aria-pressed={world === book.id} aria-label={"Enter " + book.title}>
                      <strong>{book.title}</strong><CoverArt id={book.id} /><small>{book.author}</small>
                    </button>
                  </li>
                ))}
                {shownUpcoming.map((item) => {
                  const look = upcoming.indexOf(item);
                  const id = readId(item.title);
                  const volume = (
                    <span className="volume">
                      <span className="face-spine"><span>{item.title}</span></span>
                      <span className="face-cover" aria-hidden="true" data-title={item.title} data-author={item.author} />
                    </span>
                  );
                  return (
                    <li key={item.title} tabIndex={id ? undefined : 0} className={"spine spine-" + (look % 7) + " tall-" + (look % 4)} title={item.title + " by " + item.author + (id ? " (read now)" : " (coming soon)")}>
                      {id ? <Link className="spine-link" href={"/read/" + id} aria-label={"Read " + item.title}>{volume}</Link> : volume}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="genres" role="group" aria-label="Choose a genre">
              {genres.map((item) => (
                <button type="button" key={item} aria-pressed={genre === item} onClick={() => { setGenre(item); setWorld(null); }}>
                  {item === "All" ? "Everything" : item}
                  <sup aria-hidden="true">{[...books, ...upcoming].filter((entry) => item === "All" || entry.genres.includes(item)).length}</sup>
                </button>
              ))}
            </div>
            <p className="room-note">{shownBooks.length === 0 ? "No characters to chat with in " + genre + " yet. Open a spine to read." : "Pick a cover to meet its people, or a spine to read the book."}</p>
          </div>
          <div className="books">
            {shownBooks.map((book) => {
              const saved = preferences.savedBooks.includes(book.id);
              return (
                <article key={book.id} className={"book-entry" + (world === book.id ? " is-selected" : "")}>
                  <h3>{book.title}</h3>
                  <p className="tags">{book.genres.map((item) => <span key={item}>{item}</span>)}</p>
                  <p className="metadata">{book.mood}</p>
                  <p className="muted">{book.description}</p>
                  <p className="metadata">Practise: {book.skill}</p>
                  <div className="book-actions">
                    <button type="button" className="button secondary" aria-pressed={saved} aria-label={(saved ? "Saved: " : "Save ") + book.title} onClick={() => setPreferences((previous) => toggleBook(previous, book.id))}><Icon name={saved ? "check" : "bookmark"} />{saved ? "Saved" : "Save"}</button>
                    <Link className="text-button" href={"/read/" + book.id}>Read the whole book</Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div id="cast" aria-live="polite">
            {world && (
              <div className="cast" key={world}>
                <div className="cast-window"><Backdrop world={bookOf(world).look} fov={34} /><p>{bookOf(world).mood}</p></div>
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
