"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { characters, story, type Character } from "@/features/library/catalog";
import { languages, MAX_HISTORY, MAX_MESSAGE_LENGTH, type ChatMessage, type Language } from "./contracts";

export function CharacterChat({ character }: { character: Character }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [language, setLanguage] = useState<Language>("en");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const thread = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages, pending, error]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || pending) return;
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setDraft("");
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ characterId: character.id, language, messages: next.slice(-MAX_HISTORY) }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reply !== "string") {
        throw new Error(typeof data.error === "string" ? data.error : "Conversation failed. Please try again.");
      }
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (failure) {
      setMessages(messages);
      setDraft(content);
      setError(failure instanceof Error ? failure.message : "Connection failed. Please try again.");
    } finally {
      setPending(false);
      input.current?.focus();
    }
  }

  return (
    <div className="chat-page">
      <header className="header chat-header">
        <Link href="/" className="wordmark" aria-label="Plotbound home"><Icon name="book"/>plotbound<span>.</span></Link>
        <Link className="quiet-link" href="/#characters">Explore characters <Icon name="chevron"/></Link>
      </header>
      <main className="chat-layout">
        <aside className="chat-scene">
          <div className={"chat-scene-art character-portrait " + character.portrait} aria-hidden="true"/>
          <div className="chat-scene-shade"/>
          <div className="chat-scene-caption">
            <p className="eyebrow"><span /> {character.role}</p>
            <h1>{character.name}</h1>
            <p>{story.title}</p>
          </div>
        </aside>
        <section className="chat-panel" aria-label="Character conversation">
          <div className="chat-panel-header">
            <div>
              <p className="eyebrow">Sarvam AI · Role-play</p>
              <h2>{character.name}</h2>
            </div>
            <div className="chat-switcher" aria-label="Switch character">
              {characters.map((item) => <Link className={"chat-avatar character-portrait " + item.portrait} key={item.id} href={"/chat/" + item.id} aria-label={"Chat with " + item.name} aria-current={item.id === character.id ? "page" : undefined} title={item.name}/>)}
            </div>
          </div>
          <div className="chat-thread" ref={thread} role="log" aria-label="Conversation messages" aria-live="polite">
            <div className="chat-message assistant">
              <span className="chat-speaker">{character.name} · Introduction</span>
              <p>{character.introduction}</p>
            </div>
            {messages.map((message, index) => (
              <div className={"chat-message " + message.role} key={index}>
                <span className="chat-speaker">{message.role === "user" ? "You" : character.name + " · AI"}</span>
                <p>{message.content}</p>
              </div>
            ))}
            {pending && <div className="chat-message assistant pending" role="status">Thinking…</div>}
            {error && <p className="chat-error" role="alert">{error}</p>}
            {messages.length === 0 && !pending &&
              <div className="chat-prompts">
                {(character.id === "sherlock" ? ["What makes a good detective?", "Tell me about your latest case."] : ["What brings you to Baker Street?", "What are you worried about?"]).map(prompt =>
                  <button className="chat-suggestion" key={prompt} onClick={() => { setDraft(prompt); input.current?.focus(); }}>{prompt}</button>
                )}
              </div>
            }
          </div>
          <div className="chat-footer">
            <div className="chat-controls">
              <label htmlFor="chat-language">Language</label>
              <select id="chat-language" value={language} disabled={pending} onChange={(event) => setLanguage(event.target.value as Language)}>
                {languages.map(item => <option value={item.id} key={item.id}>{item.label}</option>)}
              </select>
              <button className="text-button chat-reset" disabled={pending || messages.length === 0} onClick={() => { setMessages([]); setError(""); setDraft(""); }}>Reset</button>
            </div>
            <form className="chat-form" onSubmit={send}>
              <input ref={input} aria-label="Message" placeholder="Ask your character…" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={MAX_MESSAGE_LENGTH} disabled={pending} />
              <button className="button primary" type="submit" disabled={pending || !draft.trim()} aria-label="Send message"><Icon name="arrow"/></button>
            </form>
            <p className="chat-disclosure">AI-generated dialogue may be inaccurate. Messages are sent to Sarvam; avoid sensitive information. <a href={story.source} target="_blank" rel="noreferrer">Read the original</a>.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
