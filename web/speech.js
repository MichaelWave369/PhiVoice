// Browser adapter: only explicitly selected voices reported as local.
// No network fallback, automatic speech, persisted preference or utterance log.
function createLocalSpeech({synth, Utterance, report}) {
  let active = null;
  const key = voice => JSON.stringify([voice.voiceURI, voice.name, voice.lang]);
  function voices() {
    if (!synth || typeof Utterance !== 'function') return [];
    try {
      const available = Array.from(synth.getVoices()).filter(v => v.localService === true);
      const counts = new Map();
      for (const v of available) counts.set(key(v), (counts.get(key(v)) || 0) + 1);
      return available.filter(v => counts.get(key(v)) === 1);
    } catch { return []; }
  }
  function stop() {
    if (!active) return true;
    const previous = active;
    active = null; // invalidate callbacks even if cancel delivers synchronously
    try { synth.cancel(); return true; }
    catch {
      active = previous; // keep Stop available for retry
      report('Could not confirm speech stopped. Try Stop again or use device audio controls.');
      return false;
    }
  }
  function speak(text, selected) {
    if (!stop()) return false;
    if (!text.trim()) { report('Enter a message first.'); return false; }
    const voice = voices().find(v => key(v) === selected);
    if (!voice) {
      report('Choose an available local voice. Your message can still be shown as text.');
      return false;
    }
    let utterance;
    try {
      utterance = new Utterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      if (utterance.voice !== voice || voice.localService !== true) {
        report('Local voice selection could not be confirmed. Speech was not requested.');
        return false;
      }
      active = utterance;
      utterance.onstart = () => { if (active === utterance) report('Speaking using selected local voice.'); };
      utterance.onend = () => { if (active === utterance) { active = null; report('Speech finished.'); } };
      utterance.onerror = () => { if (active === utterance) { active = null; report('Speech failed. Your message remains available as text.'); } };
      report('Local speech requested.');
      synth.speak(utterance);
      return true;
    } catch {
      if (active === utterance && !stop()) return false;
      report('Local speech could not start. Your message remains available as text.');
      return false;
    }
  }
  return {voices, key, speak, stop};
}
