// The button sounds and the background music, all worked out in code: there are no recordings, and the melodies are
// original. js/sound.js decides when they play.
const RATE = 24000; // Samples a second. Enough for these soft sounds, and light for a phone.
const TAU = Math.PI * 2;
const hertz = (key) => 440 * 2 ** ((key - 69) / 12); // Piano key numbers: 60 is middle C.

function noiseMaker(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x3fffffff - 1;
  };
}

const empty = (seconds) => new Float32Array(Math.ceil(seconds * RATE));

// Bring the loudest point to 1 and fade the very end, so nothing clicks.
function finish(out) {
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const tail = Math.min(out.length, 400);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = (out[i] / (peak || 1)) * Math.min(1, (out.length - 1 - i) / tail);
  }
  return out;
}

// --- Instruments. Each returns the samples of one note. ---

// A plucked silk string (Karplus-Strong).
function pluck(key, seconds = 2.6, bright = 0.5) {
  const f = hertz(key);
  const out = empty(seconds);
  const noise = noiseMaker(key * 31 + 5);
  const period = RATE / f - 0.5;
  const size = Math.floor(period);
  const part = period - size;
  const ring = new Float32Array(size + 1);
  let last = 0;
  for (let i = 0; i <= size; i += 1) {
    last += bright * (noise() - last);
    ring[i] = last;
  }
  const keep = 0.001 ** (1 / (f * seconds * 1.1));
  let old = 0;
  for (let i = 0, p = 0; i < out.length; i += 1) {
    const a = ring[p];
    const b = ring[(p + 1) % (size + 1)];
    const now = a * part + b * (1 - part);
    out[i] = now;
    ring[p] = keep * 0.5 * (now + old);
    old = now;
    p = (p + 1) % (size + 1);
  }
  // Take away any slow drift.
  let x1 = 0;
  let y1 = 0;
  for (let i = 0; i < out.length; i += 1) {
    const x = out[i];
    y1 = x - x1 + 0.99 * y1;
    x1 = x;
    out[i] = y1;
  }
  return finish(out);
}

// A struck bell: [times the pitch, loudness, seconds to fade].
function struck(f, seconds, parts) {
  const out = empty(seconds);
  for (const [times, loud, fade] of parts) {
    if (f * times > RATE * 0.45) continue;
    const step = (TAU * f * times) / RATE;
    for (let i = 0; i < out.length; i += 1) {
      const t = i / RATE;
      out[i] += loud * Math.sin(step * i) * Math.exp((-5 * t) / fade) * Math.min(1, t / 0.003);
    }
  }
  return finish(out);
}

const jade = (key) => struck(hertz(key), 1.1, [[1, 1, 1], [2.76, 0.35, 0.5], [5.4, 0.15, 0.2]]);

// A soft voice-like note. The tone leans towards the sound "oh".
function voiceWave(f) {
  const wave = new Float32Array(1024);
  for (let h = 1; h * f < 3000; h += 1) {
    const loud = (1 / h) * (0.25 + Math.exp(-(((h * f - 520) / 260) ** 2)));
    for (let i = 0; i < 1024; i += 1) wave[i] += loud * Math.sin((TAU * h * i) / 1024);
  }
  return wave;
}

function choir(key, seconds) {
  const f = hertz(key);
  const wave = voiceWave(f);
  const out = empty(seconds + 2);
  for (const detune of [0.997, 1, 1.0035]) {
    let at = detune * 900;
    let step = 0;
    for (let i = 0; i < out.length; i += 1) {
      const t = i / RATE;
      // The slow wobble. Working it out now and then is enough, and much quicker on a phone.
      if (i % 64 === 0) step = (1024 * f * detune * (1 + 0.002 * Math.sin(TAU * 4.6 * detune * t))) / RATE;
      at += step;
      const loud = Math.min(1, t / 1.6) * Math.min(1, Math.max(0, (seconds + 2 - t) / 2.2));
      out[i] += wave[Math.floor(at) & 1023] * loud * loud;
    }
  }
  return finish(out);
}

// A bamboo flute: a plain tone, some breath and a slow wobble.
function flute(key, seconds) {
  const f = hertz(key);
  const out = empty(seconds + 0.35);
  const noise = noiseMaker(key * 17 + 3);
  let phase = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < out.length; i += 1) {
    const t = i / RATE;
    const wobble = Math.min(1, Math.max(0, (t - 0.35) / 0.8));
    const slide = 1 - 0.018 * Math.exp(-t / 0.05);
    phase += (TAU * f * slide * (1 + 0.005 * wobble * Math.sin(TAU * 4.8 * t))) / RATE;
    b1 += 0.35 * (noise() - b1);
    b2 += 0.08 * (b1 - b2);
    const loud = Math.min(1, t / 0.14) * Math.min(1, Math.max(0, (seconds + 0.35 - t) / 0.4));
    const breath = (b1 - b2) * (0.07 + 0.2 * Math.exp(-t / 0.06));
    out[i] = loud * loud * (Math.sin(phase) + 0.22 * Math.sin(2 * phase) + 0.09 * Math.sin(3 * phase) + breath);
  }
  return finish(out);
}

// The two strokes of a frame drum.
function drum(from, to, seconds, slap) {
  const out = empty(seconds);
  const noise = noiseMaker(99);
  let phase = 0;
  let low = 0;
  for (let i = 0; i < out.length; i += 1) {
    const t = i / RATE;
    phase += (TAU * (to + (from - to) * Math.exp(-t / 0.035))) / RATE;
    low += 0.3 * (noise() - low);
    out[i] = Math.min(1, t / 0.002) * (Math.sin(phase) * Math.exp((-5 * t) / seconds) + slap * low * Math.exp(-t / 0.02));
  }
  return finish(out);
}

function wood() {
  const out = empty(0.12);
  for (let i = 0; i < out.length; i += 1) {
    const t = i / RATE;
    out[i] = Math.min(1, t / 0.001) * Math.exp(-t / 0.018) * (Math.sin(TAU * 860 * t) + 0.6 * Math.sin(TAU * 1410 * t));
  }
  return finish(out);
}

// Scissors through paper: two short, airy cuts.
function snip() {
  const out = empty(0.17);
  const noise = noiseMaker(41);
  let low = 0;
  for (let i = 0; i < out.length; i += 1) {
    const t = i / RATE;
    const n = noise();
    low += 0.35 * (n - low);
    const first = Math.min(1, t / 0.012) * Math.exp(-t / 0.022);
    const t2 = Math.max(0, t - 0.075);
    const second = Math.min(1, t2 / 0.003) * Math.exp(-t2 / 0.014);
    out[i] = (n - low) * (0.5 * first + second) + 0.25 * second * Math.sin(TAU * 3100 * t2);
  }
  return finish(out);
}

const INSTRUMENTS = {
  pluck: (key) => pluck(key),
  low: (key) => pluck(key, 3.2, 0.25),
  choir,
  flute,
  dum: () => drum(150, 82, 0.4, 0.3),
  tek: () => drum(420, 330, 0.09, 1.6),
};

// --- Button sounds. tan chose one for each kind of button. ---

export const BUTTON_SOUNDS = {
  main: { loud: 0.2, make: () => jade(84) },
  answer: { loud: 0.3, make: wood },
  other: { loud: 0.28, make: snip },
};

// --- Music. A note is [beat, instrument, key, loudness, beats held]. ---

const line = (instrument, loud, notes, start = 0) => notes.map(([beat, key, held = 1]) => [start + beat, instrument, key, loud, held]);
const chords = (loud, every, list) => list.flatMap((keys, i) => keys.map((key) => [i * every, 'choir', key, loud, every]));
const repeat = (times, every, notes) => Array.from({ length: times }, (_, i) => notes.map(([beat, ...rest]) => [beat + i * every, ...rest])).flat();

// Silk Road by Moonlight: tan chose it. A caravan of strings and drums plays, and a bamboo flute answers.
export const MUSIC = {
  pace: 84, // Beats a minute.
  beats: 64, // Then it starts again.
  level: 1.1,
  echo: 0.42,
  notes: [
    ...chords(0.055, 8, [[38, 50, 57], [38, 50, 57], [38, 50, 54], [36, 48, 55], [43, 50, 58], [43, 50, 55], [38, 50, 54], [43, 50, 58]]),
    ...repeat(16, 4, [[0, 'dum', 0, 0.24], [1.5, 'tek', 0, 0.09], [2, 'dum', 0, 0.17], [3, 'tek', 0, 0.1], [3.5, 'tek', 0, 0.045]]),
    ...repeat(8, 8, [[0, 'low', 38, 0.26], [2, 'low', 45, 0.15], [4, 'low', 38, 0.22], [6, 'low', 45, 0.15]]).filter(([beat]) => beat < 24 || (beat >= 48 && beat < 56)),
    ...line('low', 0.24, [[24, 36], [28, 43], [32, 43], [36, 50], [40, 43], [44, 50], [56, 43], [60, 38]]),
    ...line('pluck', 0.33, [[0, 62], [0.5, 63], [1, 66], [2, 67], [2.5, 66], [3, 63], [4, 62], [6, 57], [7, 60], [8, 62], [9, 66], [9.5, 67], [10, 69], [12, 67], [12.5, 66], [13, 63], [14, 62]]),
    ...line('flute', 0.125, [[0, 69, 3], [3, 67, 1], [4, 66, 2], [6, 62, 2], [8, 67, 3], [11, 63, 1], [12, 60, 3.5]], 16),
    ...line('pluck', 0.12, [[2, 57], [2.5, 62], [6, 66], [6.5, 69], [10, 60], [10.5, 63], [14, 67], [14.5, 63], [15, 60]], 16),
    ...line('pluck', 0.33, [[0, 74], [1, 72], [1.5, 70], [2, 69], [4, 70], [4.5, 69], [5, 67], [6, 66], [8, 67], [8.5, 69], [9, 70], [10, 69], [11, 67], [12, 66], [12.5, 67], [13, 69], [14, 69]], 32),
    ...line('flute', 0.07, [[0, 62, 7], [8, 67, 6.5]], 32),
    ...line('flute', 0.125, [[0, 62, 2], [2, 66, 2], [4, 69, 3.5], [8, 70, 2], [10, 69, 1], [11, 67, 1], [12, 62, 3.5]], 48),
    ...line('pluck', 0.13, [[2, 57], [2.5, 62], [6, 66], [6.5, 69], [7, 74], [10, 62], [10.5, 67], [14, 63], [14.5, 60], [15, 57]], 48),
  ].sort((a, b) => a[0] - b[0]),
};

// --- Playing ---

const HELD = ['choir', 'flute']; // Only these sound different when a note is longer.
const noteName = ([, instrument, key, , held = 1], pace) => (
  `${instrument} ${key}${HELD.includes(instrument) ? ` ${held} ${pace}` : ''}`);
export const makeNote = ([, instrument, key, , held = 1], pace) => INSTRUMENTS[instrument](key, (held * 60) / pace);

const AHEAD = 2.5; // Seconds of music handed to the browser in advance.
const PLAN_EVERY = 400; // Milliseconds. A tab in the background may run this only once a second.
const REST = 25; // Milliseconds between making two notes, so that a slow phone can draw in between.
const FIRST_NOTES = 8; // The music starts once the notes of this many beats are made.

// The sound of a room, for the echo.
function makeRoom(audio) {
  const room = audio.createBuffer(2, Math.ceil(audio.sampleRate * 2.4), audio.sampleRate);
  for (const side of [0, 1]) {
    const data = room.getChannelData(side);
    const noise = noiseMaker(11 + side * 6);
    let soft = 0;
    for (let i = 0; i < data.length; i += 1) {
      soft += 0.4 * (noise() - soft);
      data[i] = soft * Math.exp((-6 * i) / data.length);
    }
  }
  return room;
}

export function createPlayer(audio) {
  const made = new Map();
  const out = audio.createDynamicsCompressor(); // Catches a loud moment.
  out.threshold.value = -10;
  out.connect(audio.destination);
  let echo;
  let playing = null;

  function buffer(name, make) {
    if (!made.has(name)) {
      const samples = make();
      const sound = audio.createBuffer(1, samples.length, RATE);
      sound.copyToChannel(samples, 0);
      made.set(name, sound);
    }
    return made.get(name);
  }

  function start(sound, loud, to, when = 0) {
    const source = audio.createBufferSource();
    const volume = audio.createGain();
    source.buffer = sound;
    volume.gain.value = loud;
    source.connect(volume);
    volume.connect(to);
    source.onended = () => volume.disconnect();
    source.start(when);
  }

  function stop() {
    if (!playing) return;
    const { dry, wet, timers } = playing;
    timers.forEach(clearInterval);
    for (const part of [dry, wet]) part.gain.setTargetAtTime(0, audio.currentTime, 0.12);
    setTimeout(() => { dry.disconnect(); wet.disconnect(); }, 1000);
    playing = null;
  }

  function play() {
    if (playing) return;
    const { notes, pace, beats, level, echo: far } = MUSIC;
    const beat = 60 / pace;
    if (!echo) {
      echo = audio.createConvolver();
      echo.buffer = makeRoom(audio);
      echo.connect(out);
    }
    const dry = audio.createGain();
    const wet = audio.createGain();
    dry.gain.value = level;
    wet.gain.value = far;
    dry.connect(out);
    dry.connect(wet);
    wet.connect(echo);
    const timers = [];
    playing = { dry, wet, timers };
    const ready = (note) => buffer(noteName(note, pace), () => makeNote(note, pace));

    let next = 0; // Counts on through every repeat, so the music has no gap.
    let began;
    const plan = () => {
      for (;;) {
        const note = notes[next % notes.length];
        const when = began + (Math.floor(next / notes.length) * beats + note[0]) * beat;
        if (when > audio.currentTime + AHEAD) return;
        if (when > audio.currentTime - 0.05) start(ready(note), note[3], dry, when); // Otherwise it is too late.
        next += 1;
      }
    };
    const begin = () => {
      began = audio.currentTime + 0.1;
      plan();
      timers.push(setInterval(plan, PLAN_EVERY));
    };

    // Makes one new note at a time, in the order that they are heard.
    const waiting = [...new Map(notes.map((note) => [noteName(note, pace), note])).values()];
    const making = setInterval(() => {
      const note = waiting.shift();
      if (note) ready(note);
      if (began === undefined && !(waiting[0]?.[0] < FIRST_NOTES)) begin();
      if (!waiting.length) clearInterval(making);
    }, REST);
    timers.push(making);
  }

  return {
    press(kind) {
      const { loud, make } = BUTTON_SOUNDS[kind];
      start(buffer(kind, make), loud, out);
    },
    play,
    stop,
  };
}
