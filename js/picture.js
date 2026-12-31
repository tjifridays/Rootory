// The pictures that a player shares. Drawn on this device from the backend's game, and never uploaded.
import {
  fruitDrawing, guardianDrawing, guardianSlots, guardianTotalText, heightText, WIDE_BOX, wideTreeDrawing, wideTreeFruits,
} from './view.js';

const WIDTH = 1080;
const HEIGHT = 1350;
const NAME = 'rootory';
const GROUND = 1010; // Where the tree and the landmarks stand.

function load(address) {
  return new Promise((done, fail) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => fail(new Error(`No drawing: ${address}`));
    image.src = address;
  });
}

function easel() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const colour = (name) => css.getPropertyValue(`--${name}`).trim();
  const fonts = { heading: colour('heading-font'), body: getComputedStyle(document.body).fontFamily };

  // Text in the middle at `x`. It gets smaller until it fits `width`.
  function write(text, y, { x = WIDTH / 2, size, font = 'body', weight = 700, fill = 'text', width = 960 }) {
    let fitted = size;
    do pen.font = `${weight} ${fitted}px ${fonts[font]}`; while (pen.measureText(text).width > width && (fitted -= 2) > 12);
    pen.textAlign = 'center';
    pen.fillStyle = colour(fill);
    pen.fillText(text, x, y);
  }

  async function place(address, x, y, width, height, { glow = 0, opacity = 1 } = {}) {
    const image = await load(address);
    pen.save();
    pen.globalAlpha = opacity;
    if (glow) { pen.shadowColor = 'rgb(255 194 90 / 45%)'; pen.shadowBlur = glow; }
    pen.drawImage(image, x, y, width, height);
    pen.restore();
  }

  // Resolves with the drawing, or the emoji in its place.
  const guardian = (animal, kind, look, x, y, width, options) =>
    place(guardianDrawing(animal, kind, look), x, y, width, width * 200 / 240, options).catch(() => {
      pen.textAlign = 'center';
      pen.font = `${width * 0.6}px ${fonts.body}`;
      pen.fillText(animal.emoji, x + width / 2, y + width * 0.65);
    });

  function box(x, y, width, height, radius, fill, line, lineWidth = 2) {
    pen.beginPath();
    if (pen.roundRect) pen.roundRect(x, y, width, height, radius);
    else pen.rect(x, y, width, height); // An older phone.
    pen.fillStyle = colour(fill);
    pen.fill();
    pen.strokeStyle = colour(line);
    pen.lineWidth = lineWidth;
    pen.stroke();
  }

  // The file to share. The page shows the same one.
  const png = () => new Promise((done, fail) => {
    canvas.toBlob((blob) => (blob ? done({ blob }) : fail(new Error('No picture'))), 'image/png');
  });

  return { png, pen, colour, write, place, guardian, box };
}

async function sky({ pen, colour, place }, ground) {
  const shade = pen.createLinearGradient(0, 0, 0, HEIGHT);
  shade.addColorStop(0, colour('night'));
  shade.addColorStop(0.55, colour('sea'));
  shade.addColorStop(1, colour('night'));
  pen.fillStyle = shade;
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  if (ground) {
    await place('./design/art/hills.svg', 0, ground - 90, WIDTH, 720);
    pen.fillStyle = colour('hill-front');
    pen.fillRect(0, ground + 400, WIDTH, HEIGHT);
  }
}

const globe = ({ place }, x, y, size) => place('./design/art/globe.svg', x - size / 2, y - size / 2, size, size);

async function tree({ place }, save, look, x, foot, height) {
  const scale = height / WIDE_BOX.height;
  const left = x - WIDE_BOX.width * scale / 2;
  const top = foot - height;
  await place(wideTreeDrawing(save.height), left, top, WIDE_BOX.width * scale, height, { glow: 22 });
  for (const { drawing, box } of wideTreeFruits(save, look)) {
    await place(drawing, left + box.x * scale, top + box.y * scale, box.width * scale, box.height * scale, { glow: 14 });
  }
}

const sign = ({ write }, slogan) => {
  write('Rootory', 1270, { size: 60, font: 'heading', fill: 'gold-button' });
  write(slogan, 1316, { size: 30, weight: 400, fill: 'text-soft' });
};

// The tree and all the guardians. Locked ones are outlines.
async function collectionPicture(game, look, slogan) {
  const art = easel();
  const { write, guardian, box } = art;
  await sky(art, 632);
  write('My World Tree', 100, { size: 76, font: 'heading', fill: 'gold-light' });
  write(`${heightText(game.save)} · ${guardianTotalText(game)}`, 158, { size: 40, fill: 'text' });
  await globe(art, WIDTH / 2, 440, 500);
  await tree(art, game.save, look, WIDTH / 2, 778, 590);
  const slots = guardianSlots(game);
  const columns = 6;
  const gap = 14;
  const side = (WIDTH - 2 * 48 - gap * (columns - 1)) / columns;
  for (const [index, { animal, owned }] of slots.entries()) {
    const x = 48 + (index % columns) * (side + gap);
    const y = 806 + Math.floor(index / columns) * (side + 24 + gap);
    box(x, y, side, side + 24, 28, owned ? 'globe-dark' : 'ink', owned ? 'gold-line' : 'locked-line', owned ? 3 : 2);
    await guardian(animal, owned ? '' : 'locked', owned ? look : '', x + 13, y + 14, side - 26, { glow: owned ? 12 : 0 });
    write(owned ? animal.name : 'Locked', y + side + 5, { x: x + side / 2, size: 27, width: side - 16,
      weight: owned ? 700 : 400, fill: owned ? 'gold-light' : 'locked-text' });
  }
  sign(art, slogan);
  return art.png();
}

// The tree, large, on the day that this fruit grew.
async function fruitPicture(game, number, look, slogan) {
  const art = easel();
  const { write, place } = art;
  await sky(art, GROUND);
  write('A fruit has grown!', 112, { size: 80, font: 'heading', fill: 'gold-light' });
  write(`My World Tree is ${heightText(game.save)} tall`, 176, { size: 42 });
  await globe(art, WIDTH / 2, 640, 780);
  await place('./design/art/landmarks.svg', -20, GROUND - 325, 1120, 431, { opacity: 0.55 });
  await tree(art, game.save, look, WIDTH / 2, GROUND + 172, 930);
  await place(fruitDrawing(number, look), 70, 210, 190, 228, { glow: 40 });
  sign(art, slogan);
  return art.png();
}

// One guardian, large, on the day that it came.
async function guardianPicture(game, animal, look, slogan) {
  const art = easel();
  const { write, guardian } = art;
  await sky(art, GROUND);
  write(`The ${animal.name} joined me!`, 120, { size: 80, font: 'heading', fill: 'gold-light' });
  write(`I now have ${guardianTotalText(game)}`, 186, { size: 42 });
  await globe(art, WIDTH / 2, 610, 760);
  await art.place('./design/art/landmarks.svg', -20, GROUND - 325, 1120, 431, { opacity: 0.55 });
  await guardian(animal, '', look, WIDTH / 2 - 390, 330, 780, { glow: 34 });
  sign(art, slogan);
  return art.png();
}

// `subject` holds the guardian or the number of the fruit that has just come. Without either, it is the collection.
export function drawPicture(game, look, slogan, { animal, fruit }) {
  if (animal) return guardianPicture(game, animal, look, slogan);
  return fruit ? fruitPicture(game, fruit, look, slogan) : collectionPicture(game, look, slogan);
}

const COPY_LIMIT = 1000; // The share menu opens only soon after the press, so a slow copy must not hold it up.

// Puts the picture on the clipboard, ready to paste into a chat. Gives false if this browser cannot.
async function copyPicture(blob) {
  const { navigator, ClipboardItem } = globalThis;
  if (!navigator?.clipboard?.write || !ClipboardItem) return false;
  let timer;
  try {
    const copying = navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => true);
    return await Promise.race([copying, new Promise((done) => { timer = setTimeout(() => done(false), COPY_LIMIT); })]);
  } catch (error) {
    console.warn('Not copied:', error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

// A person needs longer than this to choose an app. A menu that is done sooner did not take the picture.
const QUICKEST_CHOICE = 500;
let isMenuBroken = false; // Until the page is loaded again.

// Some apps open links in a browser of their own, whose share menu drops the picture and sends an empty message.
const isInsideAnApp = () => {
  const { navigator, document } = globalThis;
  return /; wv\)/.test(navigator?.userAgent ?? '') || Boolean(document?.referrer?.startsWith?.('android-app:'));
};

// Copies the picture first, then opens the share menu of a phone or tablet. A computer has no menu and saves it.
// Gives `way`: 'saved' on a computer, 'shared' after the menu, or 'shown' on a phone whose menu cannot take the picture.
// `isCopied` says if the picture is on the clipboard.
export async function sharePicture({ blob }) {
  const { navigator, matchMedia } = globalThis;
  const isCopied = await copyPicture(blob);
  if (!matchMedia?.('(pointer: coarse)').matches) {
    savePicture({ blob });
    return { way: 'saved', isCopied };
  }
  const file = new File([blob], `${NAME}.png`, { type: 'image/png' });
  if (isMenuBroken || isInsideAnApp() || !navigator?.canShare?.({ files: [file] })) return { way: 'shown', isCopied };
  const opened = Date.now();
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error.name === 'AbortError') return { way: 'shared', isCopied }; // The player closed the menu.
    console.error(error);
    return { way: 'shown', isCopied };
  }
  isMenuBroken = Date.now() - opened < QUICKEST_CHOICE;
  return { way: isMenuBroken ? 'shown' : 'shared', isCopied };
}

export function savePicture({ blob }) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${NAME}-${Date.now()}.png`; // A phone would ask about a second file with the same name.
  link.target = '_blank'; // A browser that cannot save opens it beside the game.
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
