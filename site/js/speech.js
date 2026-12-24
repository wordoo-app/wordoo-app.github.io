// Reads English aloud with the phone's own en-US voice.
import { toast } from './dom.js';

const synth = window.speechSynthesis;
synth?.getVoices(); // starts loading the voice list

export function speak(text, rate = 0.92) {
  if (!synth) return toast('This browser cannot read aloud.');
  synth.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'en-US';
  speech.rate = rate;
  const voice = synth.getVoices().find((v) => v.lang.replace('_', '-') === 'en-US');
  if (voice) speech.voice = voice;
  speech.onerror = (event) => {
    if (!['canceled', 'interrupted'].includes(event.error)) toast('The voice did not work. Check your phone’s text-to-speech setting.');
  };
  synth.speak(speech);
}
