"use client";

export interface Voice { ok: boolean; say: (text: string, rate?: number) => void }

/** Web Speech API with a graceful fallback: if the device has no voice for the language the UI shows the text instead. */
export function voiceFor(lang: string): Voice {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return { ok: false, say: () => {} };
  const base = lang.slice(0, 2).toLowerCase();
  const pickVoice = () => {
    const vs = window.speechSynthesis.getVoices();
    return vs.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ?? vs.find((v) => v.lang.toLowerCase().startsWith(base));
  };
  return {
    get ok() { return !!pickVoice(); },
    say(text, rate = 0.9) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = rate;
      const v = pickVoice(); if (v) u.voice = v;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    },
  };
}
export const frenchVoice = () => voiceFor("fr-FR");
/** Lesson ids carry their language: es-… is Spanish, fr-… is French. */
export const voiceForLesson = (lessonId: string) => voiceFor(lessonId.startsWith("es-") ? "es-ES" : "fr-FR");
