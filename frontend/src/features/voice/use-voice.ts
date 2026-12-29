"use client";

import { useEffect, useRef, useState } from "react";
import type { Language } from "../chat/contracts";

const MAX_SECONDS = 25;

/** Listening to replies and speaking messages, both through our own server routes. */
export function useVoice(onTranscript: (text: string) => void, onError: (message: string) => void) {
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [mic, setMic] = useState<"idle" | "recording" | "working">("idle");
  const audio = useRef<HTMLAudioElement | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const cache = useRef(new Map<string, string>());

  useEffect(() => () => {
    audio.current?.pause();
    recorder.current?.stream.getTracks().forEach((track) => track.stop());
  }, []);

  function stopSpeaking() {
    audio.current?.pause();
    setSpeaking(null);
  }

  async function speak(key: string, text: string, characterId: string, language: Language) {
    if (speaking === key) return stopSpeaking();
    stopSpeaking();
    setSpeaking(key);
    // Created during the click, so phones allow it to play once the sound arrives.
    const player = new Audio();
    audio.current = player;
    try {
      const id = characterId + language + text;
      let source = cache.current.get(id);
      if (!source) {
        const response = await fetch("/api/speak", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, characterId, language }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        source = "data:audio/mpeg;base64," + data.audio;
        cache.current.set(id, source);
      }
      if (audio.current !== player) return;
      player.src = source;
      player.onended = () => setSpeaking(null);
      await player.play();
    } catch (failure) {
      if (audio.current !== player) return;
      setSpeaking(null);
      onError(failure instanceof Error && failure.message ? failure.message : "Could not play the voice.");
    }
  }

  async function toggleMic(language: Language) {
    if (mic === "working") return;
    if (mic === "recording") { recorder.current?.stop(); return; }
    stopSpeaking();
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { onError("Allow the microphone to speak your message."); return; }
    const next = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const limit = setTimeout(() => { if (next.state === "recording") next.stop(); }, MAX_SECONDS * 1000);
    next.ondataavailable = (event) => chunks.push(event.data);
    next.onstop = async () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      setMic("working");
      try {
        const form = new FormData();
        form.set("file", new Blob(chunks, { type: next.mimeType }), "speech");
        form.set("language", language);
        const response = await fetch("/api/listen", { method: "POST", body: form });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        onTranscript(data.transcript);
      } catch (failure) {
        onError(failure instanceof Error && failure.message ? failure.message : "Could not hear that.");
      } finally { setMic("idle"); }
    };
    recorder.current = next;
    next.start();
    setMic("recording");
  }

  return { speaking, mic, speak, toggleMic, stopSpeaking };
}
