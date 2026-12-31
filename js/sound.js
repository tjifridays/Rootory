// The sound when something unlocks, made in code, and this device's choice to hear it or not.
const NAME = 'rootory.sound';
const NOTES = [523, 659, 784, 1047]; // C, E, G and a high C, in hertz.
const STEP = 0.11; // Seconds from one note to the next.
const LENGTH = 0.5;
const VOLUME = 0.12;
const LATEST = 1000; // A sound that the browser held back for longer than this is not worth playing.

let unsaved = null; // The choice, while the browser cannot save it.
let audio;

// On, unless the player turned it off. That covers a new player and a damaged setting.
export function isSoundOn() {
  if (unsaved !== null) return unsaved;
  try {
    return globalThis.localStorage.getItem(NAME) !== 'off';
  } catch {
    return true;
  }
}

// Returns the new setting.
export function toggleSound() {
  const isOn = !isSoundOn();
  try {
    globalThis.localStorage.setItem(NAME, isOn ? 'on' : 'off');
    unsaved = null;
  } catch {
    unsaved = isOn;
  }
  return isOn;
}

function playNote(pitch, start) {
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = 'triangle';
  tone.frequency.value = pitch;
  // Each note starts softly and fades out, so it does not click.
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(VOLUME, start + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + LENGTH);
  tone.connect(volume);
  volume.connect(audio.destination);
  tone.start(start);
  tone.stop(start + LENGTH);
}

// Nothing has to wait for this. Without sound, the game carries on.
export async function playUnlock() {
  if (!isSoundOn() || !globalThis.AudioContext) return;
  try {
    audio ??= new globalThis.AudioContext();
    const asked = Date.now();
    if (audio.state !== 'running') await audio.resume();
    if (Date.now() - asked > LATEST) return;
    NOTES.forEach((pitch, index) => playNote(pitch, audio.currentTime + index * STEP));
  } catch (error) {
    console.warn('No sound:', error);
  }
}
