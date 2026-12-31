// Every sound in the game, and this device's choice to hear them or not.
import { createPlayer } from './music.js';
import { remembered } from './remember.js';

const setting = remembered('rootory.sound');
// The short tune when something unlocks.
const NOTES = [523, 659, 784, 1047]; // C, E, G and a high C, in hertz.
const STEP = 0.11; // Seconds from one note to the next.
const LENGTH = 0.5;
const VOLUME = 0.12;
const LATEST = 1000; // A sound that the browser held back for longer than this is not worth playing.

let audio;
let player;
let hasPressed = false; // Browsers allow no sound before the first press.

// On, unless the player turned it off. That covers a new player and a damaged setting.
export const isSoundOn = () => setting.get() !== 'off';

// Returns the new setting.
export function toggleSound() {
  const isOn = !isSoundOn();
  setting.set(isOn ? 'on' : 'off');
  playMusic();
  return isOn;
}

// Starts the music, or stops it when sound is off.
function playMusic() {
  if (!hasPressed) return;
  try {
    if (isSoundOn()) getPlayer().play();
    else player?.stop();
  } catch (error) {
    console.warn('No music:', error);
  }
}

function getPlayer() {
  audio ??= new globalThis.AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {}); // Some browsers need to be asked, also after a press.
  player ??= createPlayer(audio);
  return player;
}

// `kind` is main, answer or other. The first press also starts the music.
export async function playPress(kind) {
  hasPressed = true;
  if (!isSoundOn() || !globalThis.AudioContext) return;
  try {
    const ready = getPlayer();
    const asked = Date.now();
    if (audio.state !== 'running') await audio.resume();
    if (Date.now() - asked <= LATEST) ready.press(kind);
    playMusic();
  } catch (error) {
    console.warn('No sound:', error);
  }
}

// Silent while the player looks at another tab or app.
export async function pauseSound(isAway) {
  try {
    if (isAway) await audio?.suspend();
    else await audio?.resume();
  } catch (error) {
    console.warn('No sound:', error);
  }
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
