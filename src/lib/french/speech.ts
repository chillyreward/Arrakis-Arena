"use client";

export interface Voice { ok: boolean; say: (text: string, rate?: number) => void }

/** Web Speech API with a graceful fallback: if the device has no French voice we say so and the UI shows the text instead. */
export function frenchVoice(): Voice {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return { ok: false, say: () => {} };
  const pickVoice = () => {
    const vs = window.speechSynthesis.getVoices();
    return vs.find((v) => v.lang.toLowerCase().startsWith("fr-fr")) ?? vs.find((v) => v.lang.toLowerCase().startsWith("fr"));
  };
  return {
    get ok() { return !!pickVoice(); },
    say(text, rate = 0.9) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR"; u.rate = rate;
      const v = pickVoice(); if (v) u.voice = v;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    },
  };
}
