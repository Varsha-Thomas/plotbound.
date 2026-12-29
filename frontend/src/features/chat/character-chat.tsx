"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { bookOf, castOf, characters, type Character } from "@/features/library/catalog";
import { OpenBook } from "@/features/world/open-book";
import { Portrait } from "@/features/world/portrait";
import { Backdrop } from "@/features/world/backdrop";
import { fresh, parseProgress, PROGRESS_KEY, turnsLeft, type Progress } from "./progress";
import { useVoice } from "@/features/voice/use-voice";
import { HISTORY_KEY, parseHistories, serialiseHistories } from "./history";
import { languages, MAX_HISTORY, MAX_MESSAGE_LENGTH, type ChatMessage, type Language } from "./contracts";

type Histories = Record<string, ChatMessage[]>;

const quickReplies = [
  ["Wait, why?", "Wait, why do you say that?"],
  ["I disagree", "Hot take: I think you're wrong. Change my mind."],
  ["What would you do?", "What would you do if you were me?"],
] as const;

const WIDE = "(min-width: 821px)";
function watchWidth(change: () => void) {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

export function CharacterChat({ character: initial }: { character: Character }) {
  const [activeId, setActiveId] = useState(initial.id);
  const [histories, setHistories] = useState<Histories>({});
  const [language, setLanguage] = useState<Language>("en");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const wide = useSyncExternalStore(watchWidth, () => window.matchMedia(WIDE).matches, () => true);
  const [progress, setProgress] = useState<Progress>({});
  const [loaded, setLoaded] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const character = characters.find((item) => item.id === activeId) ?? initial;
  const book = bookOf(character.bookId);
  const messages = histories[activeId] ?? [];
  const firstName = character.name.replace("Mr. ", "").replace("Sherlock ", "").replace("Dr. ", "").replace("Lord ", "").split(" ")[0];

  const voice = useVoice(
    (text) => { setDraft((old) => (old ? old + " " : "") + text); input.current?.focus(); },
    setError,
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { setProgress(parseProgress(localStorage.getItem(PROGRESS_KEY))); }
      catch { /* Works without storage; progress then lasts until reload. */ }
      try { setHistories(parseHistories(localStorage.getItem(HISTORY_KEY))); }
      catch { /* Chats then last until reload. */ }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); }
    catch { /* Storage may be disabled. */ }
  }, [progress, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(HISTORY_KEY, serialiseHistories(histories)); }
    catch { /* Storage may be disabled. */ }
  }, [histories, loaded]);

  const entry = progress[activeId] ?? fresh;
  const left = turnsLeft(entry);
  const locked = left === 0;

  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [activeId, histories, pending, error]);

  function switchTo(next: Character) {
    if (pending || next.id === activeId) return;
    voice.stopSpeaking();
    setActiveId(next.id);
    setError("");
    setDraft("");
    window.history.replaceState(null, "", "/chat/" + next.id);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(draft);
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || pending || !loaded || locked) return;
    const id = activeId;
    const level = entry.level;
    const previous = messages;
    const next: ChatMessage[] = [...previous, { role: "user", content }];
    setHistories((all) => ({ ...all, [id]: next }));
    setDraft("");
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ characterId: id, language, messages: next.slice(-MAX_HISTORY), level }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reply !== "string") {
        throw new Error(typeof data.error === "string" ? data.error : "Conversation failed. Please try again.");
      }
      setHistories((all) => ({ ...all, [id]: [...next, { role: "assistant", content: data.reply }] }));
      setProgress((all) => {
        const current = all[id] ?? fresh;
        return { ...all, [id]: { ...current, used: current.used + 1 } };
      });
    } catch (failure) {
      setHistories((all) => ({ ...all, [id]: previous }));
      setDraft(content);
      setError(failure instanceof Error ? failure.message : "Connection failed. Please try again.");
    } finally {
      setPending(false);
      input.current?.focus();
    }
  }

  return (
    <div className="chat-page" data-world={book.look}>
      <header className="header">
        <Link href="/" className="wordmark" aria-label="Plotbound home"><Icon name="book"/>plotbound<span>.</span></Link>
        <Link className="quiet-link" href="/#library">The library <Icon name="chevron"/></Link>
      </header>
      <main className="chat-layout">
        <div className="chat-scene">
          <Backdrop world={book.look} fov={34} />
          <div className="chat-scene-caption" key={character.id}>
            <p className="sticker">{book.title}</p>
            <h1>{character.name}</h1>
          </div>
        </div>
        <aside className="story-side" aria-label="About this scene">
          <details open={wide} key={String(wide)}>
            <summary>About this scene</summary>
            <h3>Where you are</h3>
            <p>{book.where}</p>
            <h3>Who’s who</h3>
            <ul>{book.people.map(([name, note]) => <li key={name}><b>{name}</b>{note}</li>)}</ul>
            <h3>Their vibe</h3>
            <p>{character.description}</p>
            <p className="tags">{character.traits.map((trait) => <span key={trait}>{trait}</span>)}</p>
            <p><Link className="text-button" href={"/read/" + book.id}>Read the whole book</Link></p>
          </details>
        </aside>
        <section className="chat-panel" aria-label="Character conversation">
          <div className="chat-panel-header">
            <div className="chat-switcher" role="group" aria-label="Switch character">
              {castOf(book.id).map((item) => (
                <button type="button" key={item.id} className="chip" onClick={() => switchTo(item)} disabled={pending} aria-label={"Chat with " + item.name} aria-pressed={item.id === activeId}>
                  <Portrait character={item} /><span>{item.name.replace(" Bennet", "").replace(" Earnshaw", "")}</span>
                </button>
              ))}
            </div>
            <select id="chat-language" aria-label="Language" value={language} disabled={pending} onChange={(event) => setLanguage(event.target.value as Language)}>
              {languages.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
            </select>
            <button type="button" className="text-button chat-reset" disabled={pending || messages.length === 0} onClick={() => { voice.stopSpeaking(); setHistories((all) => ({ ...all, [activeId]: [] })); setError(""); setDraft(""); }}>Reset</button>
          </div>
          <div className="chat-thread" ref={thread} role="log" aria-label="Conversation messages" aria-live="polite">
            <div className="chat-message assistant">
              <span className="chat-speaker">{character.name} · Introduction</span>
              <p>{character.introduction}</p>
            </div>
            {messages.map((message, index) => (
              <div className={"chat-message " + message.role} key={activeId + index}>
                <span className="chat-speaker">{message.role === "user" ? "You" : character.name + " · AI"}</span>
                <p>{message.content}</p>
                {message.role === "assistant" && (
                  <button type="button" className="listen" aria-pressed={voice.speaking === activeId + index} onClick={() => void voice.speak(activeId + index, message.content, activeId, language)}>
                    {voice.speaking === activeId + index ? "Stop" : "Listen"}
                  </button>
                )}
              </div>
            ))}
            {/* The page is offered after a first answer, and stays available once messages run out. */}
            {castOf(book.id).map((item) => (
              <div key={item.id} hidden={item.id !== activeId || ((histories[item.id]?.length ?? 0) < 2 && !locked && entry.level === 1)}>
                <OpenBook book={book} passage={item.passage} speaker={item.name} read={progress[item.id]?.level === 2} onRead={() => setProgress((all) => ({ ...all, [item.id]: { level: 2, used: 0 } }))} />
              </div>
            ))}
            {pending && <div className="chat-message assistant pending" role="status">{firstName} is typing<i /><i /><i /></div>}
            {!pending && !locked && messages.at(-1)?.role === "assistant" && (
              <div className="chat-prompts" aria-label="Quick replies">
                {quickReplies.map(([label, text]) => <button type="button" className="chat-suggestion" key={label} onClick={() => void send(text)}>{label}</button>)}
              </div>
            )}
            {locked && (
              <p className="gate" role="status">
                {entry.level === 1
                  ? `${firstName} has more to tell. Read the marked page to carry on.`
                  : `That’s all from ${firstName} for now. The rest of the story is in the novel.`}
              </p>
            )}
            {error && <p className="chat-error" role="alert">{error}</p>}
            {messages.length === 0 && !pending && !locked && (
              <div className="chat-prompts">
                {character.prompts.map((prompt) => (
                  <button type="button" className="chat-suggestion" key={prompt} onClick={() => { setDraft(prompt); input.current?.focus(); }}>{prompt}</button>
                ))}
              </div>
            )}
          </div>
          <div className="chat-footer">
            <p className="turns">{left} {left === 1 ? "message" : "messages"} left{entry.level === 1 ? " before the next page" : ""}</p>
            <form className="chat-form" onSubmit={submit}>
              <input ref={input} aria-label="Message" placeholder={"Ask " + firstName + "…"} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={MAX_MESSAGE_LENGTH} disabled={pending || locked} />
              <button type="button" className="mic" aria-pressed={voice.mic === "recording"} aria-label={voice.mic === "recording" ? "Stop recording" : "Speak your message"} title={voice.mic === "recording" ? "Stop recording" : "Speak your message"} disabled={pending || locked || voice.mic === "working"} onClick={() => { setError(""); void voice.toggleMic(language); }}><Icon name="mic"/></button>
              <button className="button primary" type="submit" disabled={pending || locked || !draft.trim()} aria-label="Send message"><Icon name="arrow"/></button>
            </form>
            <p className="chat-disclosure">{voice.mic === "recording" ? "Listening… tap the mic again when you are done." : voice.mic === "working" ? "Writing that down…" : "AI dialogue may be inaccurate. Messages and recordings go to Sarvam; chats are saved in this browser."}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
