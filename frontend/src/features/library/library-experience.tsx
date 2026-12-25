"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Dialog } from "@/components/dialog";
import { characters, story, type Character } from "./catalog";
import { defaultPreferences, parsePreferences, selectCharacter, SHELF_KEY, toggleSaved, type Preferences } from "./preferences";

type Overlay = { type: "character"; character: Character } | { type: "shelf" } | null;

export function LibraryExperience() {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [ready, setReady] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      try { setPreferences(parsePreferences(localStorage.getItem(SHELF_KEY))); }
      catch { /* The experience works without persistent storage. */ }
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(SHELF_KEY, JSON.stringify(preferences)); }
    catch { /* Storage may be disabled by the browser. */ }
  }, [preferences, ready]);

  const selectedCharacter = characters.find((character) => character.id === preferences.characterId);

  function openShelf() {
    setMenuOpen(false);
    setOverlay({ type: "shelf" });
  }

  function choose(character: Character) {
    setPreferences((previous) => selectCharacter(previous, character.id));
    setOverlay({ type: "shelf" });
  }

  return (
    <>
      <header className="header">
        <a className="wordmark" href="#" aria-label="Plotbound home"><Icon name="book" />plotbound<span>.</span></a>
        <button className="icon-button menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="main-nav" aria-label="Toggle navigation"><Icon name={menuOpen ? "close" : "menu"} /></button>
        <nav id="main-nav" className={menuOpen ? "nav nav-open" : "nav"} aria-label="Main navigation">
          <a href="#explore" onClick={() => setMenuOpen(false)}>Explore</a>
          <a href="#characters" onClick={() => setMenuOpen(false)}>Characters</a>
          <button className="shelf-button" onClick={openShelf}><Icon name="bookmark" /> My shelf {preferences.saved && <span className="shelf-dot" aria-label="One saved story" />}</button>
        </nav>
      </header>
      <main id="main-content">
        <section className="hero" aria-labelledby="hero-heading">
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-content">
            <p className="eyebrow"><span /> Your next story awaits</p>
            <h1 id="hero-heading">Some stories<br/>are meant to<br/><em>be lived.</em></h1>
            <p className="hero-description">Meet the characters behind the pages. Discover their secrets, question their choices, and find your own way into the story.</p>
            <a href="#characters" className="button primary">Meet the characters <Icon name="arrow" /></a>
            <a className="quiet-link" href="#explore">Explore the first story <Icon name="chevron" /></a>
          </div>
          <div className="hero-caption"><span>LONDON, 1892</span><span>Arthur Conan Doyle&apos;s world</span></div>
        </section>
        <section id="explore" className="section story-section" aria-labelledby="story-heading">
          <div className="section-top">
            <div><p className="eyebrow"><span /> Explore the library</p><h2 id="story-heading">A mystery worth entering.</h2></div>
            <p className="section-note">Start with a classic. Experience it through the eyes of the people at its heart.</p>
          </div>
          <article className="story-panel">
            <div className="story-cover" role="img" aria-label="Atmospheric Victorian London street" />
            <div className="story-info">
              <p className="metadata">{story.genre} <span>·</span> {story.year} <span>·</span> Classic short story</p>
              <h3>{story.title}</h3><p className="author">{story.author}</p>
              <p className="muted">{story.description}</p>
              <div className="story-actions">
                <a className="button primary" href="#characters">Choose a character <Icon name="arrow" /></a>
                <button className={"button secondary" + (preferences.saved ? " saved" : "")} aria-pressed={preferences.saved} onClick={() => setPreferences(toggleSaved)}><Icon name={preferences.saved ? "check" : "bookmark"} />{preferences.saved ? "Saved" : "Save story"}</button>
              </div>
              <a className="source-link" href={story.source} target="_blank" rel="noreferrer"><Icon name="book"/> Read the original collection <Icon name="chevron" /></a>
            </div>
          </article>
        </section>
        <section id="characters" className="section character-section" aria-labelledby="character-heading">
          <div className="section-top">
            <div><p className="eyebrow"><span /> Choose your perspective</p><h2 id="character-heading">Meet the characters.</h2></div>
            <p className="section-note">Two perspectives. One mystery. Who will you meet first?</p>
          </div>
          <div className="characters-grid">
            {characters.map((character) => (
              <button key={character.id} className="character-card" onClick={() => setOverlay({ type: "character", character })}>
                <div className={"character-portrait " + character.portrait} aria-hidden="true" />
                <div className="character-gradient"/>
                <span className="character-details">
                  <span className="role">{character.role}</span>
                  <span className="character-name">{character.name}</span>
                  <span className="character-description">{character.description}</span>
                  <span className="profile-link">{selectedCharacter?.id === character.id ? "Selected character" : "Meet " + character.name.split(" ")[0]} <Icon name={selectedCharacter?.id === character.id ? "check" : "arrow"}/></span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
      <footer className="footer"><a className="wordmark" href="#"><Icon name="book"/>plotbound<span>.</span></a><span>Version 0.1.1 · Character conversations</span><a href="#main-content">Back to top ↑</a></footer>
      {overlay?.type === "character" && (
        <Dialog title={overlay.character.name} onClose={() => setOverlay(null)}>
          <div className={"profile-portrait character-portrait " + overlay.character.portrait}/>
          <div className="profile-content">
            <p className="eyebrow">{overlay.character.role}</p>
            <h2>{overlay.character.name}</h2>
            <p className="profile-quote">“{overlay.character.introduction}”</p>
            <p className="muted">{overlay.character.description}</p>
            <ul className="traits">{overlay.character.traits.map((trait) => <li key={trait}>{trait}</li>)}</ul>
            <button className="button primary full-width" onClick={() => choose(overlay.character)}>Choose {overlay.character.name.split(" ")[0]} <Icon name="arrow" /></button>
            <Link className="button secondary full-width chat-entry" href={"/chat/" + overlay.character.id}>Start conversation <Icon name="arrow"/></Link>
          </div>
        </Dialog>
      )}
      {overlay?.type === "shelf" && (
        <Dialog title="My shelf" onClose={() => setOverlay(null)}>
          <div className="shelf-content">
            <p className="eyebrow"><Icon name="bookmark" /> My shelf</p><h2>Your story begins here.</h2>
            {preferences.saved ? (
              <div className="shelf-item">
                <p className="metadata">{story.genre} · {story.year}</p><h3>{story.title}</h3>
                {selectedCharacter ? <p className="muted">Your selected character: <strong>{selectedCharacter.name}</strong></p> : <p className="muted">Choose a character when you&apos;re ready.</p>}
                <button className="button primary full-width" onClick={() => { setOverlay(null); document.getElementById("characters")?.scrollIntoView({ behavior: "smooth" }); }}>{selectedCharacter ? "Switch character" : "Choose a character"} <Icon name="arrow"/></button>
                {selectedCharacter && <Link className="button secondary full-width" href={"/chat/" + selectedCharacter.id}>Start conversation <Icon name="arrow"/></Link>}
                <button className="text-button" onClick={() => setPreferences(defaultPreferences)}>Remove from shelf</button>
              </div>
            ) : <p className="muted">Your shelf is empty. Save a story or choose a character to make it yours.</p>}
            <p className="note">Your shelf is saved in this browser. No account needed.</p>
          </div>
        </Dialog>
      )}
    </>
  );
}
