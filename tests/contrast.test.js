import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const names = Object.fromEntries([...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/g)].map(([, name, hex]) => [name, hex]));
const rgb = (color) => [1, 3, 5].map((at) => parseInt((names[color] ?? color).slice(at, at + 2), 16));

// The formula of the Web Content Accessibility Guidelines.
function light(parts) {
  const [r, g, b] = parts.map((part) => part / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(front, back) {
  const [high, low] = [light(front), light(back)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}
const faded = (color, behind, opacity) =>
  rgb(color).map((part, at) => part * opacity + rgb(behind)[at] * (1 - opacity));

// Text colour, background, where. All use the limit for normal text, even the large text.
const pairs = [
  ['text', 'sea', 'most text, on the lightest part of the sky'],
  ['gold-light', 'sea', 'titles, headings, links, gear, Back, the next era'],
  ['text-soft', 'sea', 'guardian progress and the top of the ruler'],
  ['text', 'hill-back', 'text on the back hill'],
  ['gold-light', 'hill-back', 'headings on the back hill'],
  ['text-soft', 'hill-back', 'small text on the back hill'],
  ['text-soft', 'hill-front', 'the anonymous ID line on S6, and progress in S3'],
  ['text', 'hill-front', 'S3, era cards, and "could not be sent"'],
  ['gold-light', 'hill-front', 'Correct, links and era names'],
  ['warn-text', 'hill-front', 'Not quite'],
  ['ink', 'lantern-edge', 'the question, on the darkest part of the lantern'],
  ['gold-light', 'sea', 'the label of a question'],
  ['ink', 'paper', 'answers'],
  ['ink', 'paper-off', 'answers that cannot be pressed'],
  ['ink', '#fff3d0', 'an answer under the mouse'],
  ['ink', 'gold-button', 'Checking…, Playing now and Open'],
  ['#fff3d0', 'sea', 'the number of an answer'],
  ['text', 'ink', 'messages on S1, S5 and S7, and the notice'],
  ['gold-light', 'ink', 'Collection and Eras buttons, and Settings rows'],
  ['text-soft', 'ink', 'small text in Settings rows'],
  ['locked-text', 'ink', 'locked guardians, and buttons that cannot be pressed'],
  ['locked-text', 'night', 'the gear, when it cannot be pressed'],
  ['gold-light', 'globe-dark', 'owned guardians'],
  ['gold-light', 'globe-dark', 'the title of a story piece without a drawing'],
  ['text-soft', 'hill-front', '"Press a piece to read its story."'],
  ['text', 'ink', 'the text of a story piece'],
  ['button-text', 'gold-button', 'main buttons, and Left and Right on S4 and S9'],
  ['warn-text', 'sea', 'Delete my progress'],
  ['text', 'night', 'the bottom of a pop-up'],
];

test('every text colour can be read on its background', (t) => {
  for (const [front, back, where] of pairs) {
    const ratio = contrast(rgb(front), rgb(back));
    t.diagnostic(`${ratio.toFixed(1)} to 1: ${front} on ${back} (${where})`);
    assert.ok(ratio >= 4.5, `${front} on ${back} is ${ratio.toFixed(2)}`);
  }
});

test('"Working…" can be read on the faded buttons', (t) => {
  for (const [front, back, behind, rule, where] of [
    ['button-text', 'gold-button', 'hill-front', '.era button:disabled', 'S5'],
    ['button-text', 'gold-button', 'sea', '.confirm button:disabled', 'S7 Cancel'],
    ['warn-text', 'sea', 'sea', '.confirm .delete:disabled', 'S7 Delete'],
  ]) {
    const opacity = Number(css.split(`${rule} {`)[1].match(/opacity: ([\d.]+);/)[1]);
    const ratio = contrast(faded(front, behind, opacity), faded(back, behind, opacity));
    t.diagnostic(`${ratio.toFixed(1)} to 1: ${front} on ${back}, faded (${where})`);
    assert.ok(ratio >= 4.5, `${where} is ${ratio.toFixed(2)}`);
  }
});

test('the list above names every text colour in style.css', () => {
  const used = [...css.matchAll(/(?:^|[\s;{])(?:color|(?<=height \{[^}]*)fill|(?<=ruler-top \{[^}]*)fill):\s*(?:var\(--([a-z-]+)\)|([^;]+));/g)].map(([, name, other]) => name ?? other);
  const known = new Set(pairs.map(([front]) => front));
  assert.ok(used.length > 10);
  assert.deepEqual([...new Set(used)].filter((name) => !known.has(name)), []);
});

test('the height on a laptop can be read on the globe, as large text', (t) => {
  const ratio = contrast(rgb('gold-light'), rgb('globe-dark'));
  t.diagnostic(`${ratio.toFixed(1)} to 1, or ${contrast(rgb('gold-light'), rgb('globe-light')).toFixed(1)} at its lightest`);
  assert.ok(contrast(rgb('gold-light'), rgb('globe-light')) >= 3);
});

// The words of S1 are over the globe, below its lightest point: a third of the way to its darker colour.
test('the words of S1 can be read on the globe', (t) => {
  const globe = rgb('globe-light').map((part, at) => (part * 2 + rgb('globe-dark')[at]) / 3);
  const back = globe.map((part, at) => part * 0.85 + rgb('sea')[at] * 0.15);
  for (const [front, least, where] of [
    ['text', 4.5, 'the slogan and the anonymous ID line'],
    ['gold-light', 3, 'the title, height and guardian count, as large text'],
  ]) {
    const ratio = contrast(rgb(front), back);
    t.diagnostic(`${ratio.toFixed(1)} to 1: ${front} (${where})`);
    assert.ok(ratio >= least, `${where} is ${ratio.toFixed(2)}`);
  }
});

test('the selection outline is clear on every background', () => {
  for (const back of ['ink', 'sea', 'hill-back', 'hill-front', 'night']) {
    assert.ok(contrast(rgb('text'), rgb(back)) >= 3, back);
  }
});
