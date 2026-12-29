import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readable } from "../src/features/reader/shelf.ts";
import { handleListen, handleSpeak } from "../src/features/voice/handlers.ts";
import { parseHistories, serialiseHistories } from "../src/features/chat/history.ts";
import { characters } from "../src/features/library/catalog.ts";
import { createPersonaPrompt } from "../src/features/chat/personas.ts";

const speak = (body: unknown) => new Request("http://x/api/speak", { method: "POST", body: JSON.stringify(body) });
const listen = () => {
  const form = new FormData();
  form.set("file", new Blob(["abc"], { type: "audio/webm;codecs=opus" }), "a.webm");
  form.set("language", "tanglish");
  return new Request("http://x/api/listen", { method: "POST", body: form });
};

test("speaking sends one character voice and returns only the audio", async () => {
  const response = await handleSpeak(speak({ text: "Hello", characterId: "holmes", language: "en" }), "secret", async (_url, init) => {
    assert.equal(JSON.parse(String(init?.body)).speaker, "ratan");
    return Response.json({ audios: ["abc"] });
  });
  assert.deepEqual(await response.json(), { audio: "abc" });
});
test("speaking rejects unknown characters and a missing key", async () => {
  assert.equal((await handleSpeak(speak({ text: "Hi", characterId: "nobody", language: "en" }), "k")).status, 400);
  assert.equal((await handleSpeak(speak({ text: "Hi", characterId: "jo", language: "en" }), "")).status, 503);
});
test("listening returns the transcript and hides provider errors", async () => {
  const ok = await handleListen(listen(), "k", async () => Response.json({ transcript: " enna da " }));
  assert.deepEqual(await ok.json(), { transcript: "enna da" });
  const bad = await handleListen(listen(), "k", async () => new Response("internal detail", { status: 500 }));
  assert.equal(bad.status, 502);
  assert.doesNotMatch(await bad.text(), /internal detail/);
});
test("saved chats survive damage and keep only the latest messages", () => {
  assert.deepEqual(parseHistories("broken"), {});
  const many = Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? "assistant" as const : "user" as const, content: "m" + i }));
  assert.equal(parseHistories(serialiseHistories({ jo: many.slice(0, 3) })).jo.length, 2);
  assert.equal(parseHistories(serialiseHistories({ jo: many })).jo.length, 30);
});
test("every character has a persona for both levels", () => {
  for (const { id } of characters) {
    for (const level of [1, 2] as const) assert.ok(createPersonaPrompt({ characterId: id, language: "en", level, messages: [] }));
  }
});

test("every readable book ships with pages", () => {
  for (const id of Object.keys(readable)) {
    const book = JSON.parse(readFileSync(new URL("../public/books/" + id + ".json", import.meta.url), "utf8"));
    assert.ok(book.pages.length > 20, id);
    for (const [, start] of book.chapters) assert.ok(start < book.pages.length, id);
  }
});
