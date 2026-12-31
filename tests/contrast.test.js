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
  ['text', 'background', 'most text'],
  ['gold', 'background', 'titles, labels, progress, links, option numbers'],
  ['background', 'gold', 'buttons'],
  ['text', '#24523f', 'the right answer'],
  ['gold', '#24523f', 'the number of the right answer'],
  ['text', '#232a3d', 'an option under the mouse'],
  ['gold', '#232a3d', 'the number of that option'],
  ['text', 'ink', 'messages in S5, S7 and the notice'],
  ['gold-light', 'background', 'Back, headings, gear'],
  ['locked-text', 'background', 'gear that cannot be pressed'],
  ['gold-light', 'ink', 'Collection, Eras and Settings rows'],
  ['text-soft', 'ink', 'small text in Settings rows'],
  ['locked-text', 'ink', 'locked guardians'],
  ['gold-light', 'globe-dark', 'owned guardians'],
  ['ink', 'gold-button', 'Playing now and Open'],
  ['text', 'hill-front', 'era cards'],
  ['gold-light', 'hill-front', 'era names'],
  ['button-text', 'gold-button', 'buttons in pop-ups and era cards'],
  ['text', 'sea', 'pop-ups'],
  ['gold-light', 'sea', 'pop-up headings'],
  ['text-soft', 'sea', 'New guardian'],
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
  const used = [...css.matchAll(/(?:^|[\s;{])color:\s*(?:var\(--([a-z-]+)\)|([^;]+));/g)].map(([, name, other]) => name ?? other);
  const known = new Set(pairs.map(([front]) => front));
  assert.ok(used.length > 10);
  assert.deepEqual([...new Set(used)].filter((name) => !known.has(name)), []);
});

test('the selection outline is clear on every background', () => {
  for (const back of ['background', 'ink', 'sea', 'hill-front', 'night']) {
    assert.ok(contrast(rgb('text'), rgb(back)) >= 3, back);
  }
});
