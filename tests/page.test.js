import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../js/config.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const html = read('index.html');

// The security rule's text, wherever its line breaks fall.
const securityRule = (text) =>
  text.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"\s*>/)?.[1];

// Every address in a src or href, with or without quotes.
const addresses = [...html.matchAll(/\s(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)]
  .map((match) => match[1] ?? match[2] ?? match[3]);

// True only if every folder and file name matches exactly, capitals included.
// Windows ignores a difference in capitals, but Vercel does not.
function existsExactly(path) {
  let folder = root;
  for (const name of path.replace(/^\.\//, '').split('/')) {
    if (!existsSync(folder) || !readdirSync(folder).includes(name)) return false;
    folder = new URL(`${encodeURIComponent(name)}/`, folder);
  }
  return true;
}

test('the security rule is the one in the TRD', () => {
  const expected = securityRule(read('docs/TRD.md'));
  assert.ok(expected, 'The TRD has no security rule');
  assert.equal(securityRule(html), expected);
  assert.equal(html.match(/Content-Security-Policy/gi).length, 1);
});

test('the page may connect only to the address in js/config.js', () => {
  const connect = securityRule(html).split(';').map((part) => part.trim())
    .filter((part) => part.startsWith('connect-src'));
  assert.deepEqual(connect, [`connect-src ${SUPABASE_URL}`]);
});

test('index.html has no inline script or style', () => {
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    assert.match(attributes, /\ssrc\s*=/i);
    assert.equal(body.trim(), '');
  }
  assert.doesNotMatch(html, /<style\b/i);
  assert.doesNotMatch(html, /<[^>]*\sstyle\s*=/i);
  assert.doesNotMatch(html, /<[^>]*\son[a-z]+\s*=/i);
  assert.doesNotMatch(html, /javascript:/i);
});

test('every local file that index.html names exists, with the same capitals', () => {
  for (const needed of ['./style.css', './vendor/supabase.js', './js/app.js']) {
    assert.ok(addresses.includes(needed), `index.html does not load ${needed}`);
  }
  // "./" is the page itself, for the Try again link.
  for (const address of addresses.filter((address) => address !== './')) {
    assert.ok(address.startsWith('./'), `${address} is not a relative path`);
    assert.ok(existsExactly(address), `${address} does not exist with these capitals`);
  }
  assert.equal(existsExactly('./JS/app.js'), false, 'The capitals check itself is broken');
});

test('the page loads nothing from another website', () => {
  for (const address of addresses) {
    assert.doesNotMatch(address, /^(?:[a-z][a-z\d+.-]*:|\/\/)/i);
  }
  assert.doesNotMatch(html, /\ssrcset\s*=/i);
  assert.doesNotMatch(read('style.css'), /@import|url\(\s*["']?(?:[a-z][a-z\d+.-]*:|\/\/)/i);
});

test('there is no folder called public', () => {
  assert.ok(!readdirSync(root).some((name) => name.toLowerCase() === 'public'));
});

test('the key in js/config.js is the publishable one', () => {
  assert.ok(SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_'));
});

test('no file in the repository contains a secret key', () => {
  // In two parts, so that this test does not find itself.
  const secretKey = new RegExp('sb_' + 'secret_[A-Za-z0-9]');
  // Tracked files, and new ones that Git would add.
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: fileURLToPath(root), encoding: 'utf8' }).split('\0').filter(Boolean);
  assert.ok(files.includes('js/config.js'));
  for (const file of new Set(files)) {
    const path = new URL(file.split('/').map(encodeURIComponent).join('/'), root);
    if (existsSync(path)) assert.doesNotMatch(readFileSync(path, 'utf8'), secretKey, file);
  }
});

const scripts = readdirSync(new URL('js/', root), { recursive: true })
  .filter((name) => name.endsWith('.js'))
  .map((name) => [name, read(`js/${name.replaceAll('\\', '/')}`)]);

test('no script puts text on the page as HTML, or runs text as code', () => {
  for (const [name, code] of scripts) {
    assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b/, name);
  }
});

test('only js/app.js imports backend.js, and no script calls fetch', () => {
  const importers = scripts.filter(([, code]) => /(?:from|import)\s*\(?\s*['"][^'"]*backend\.js['"]/.test(code));
  assert.deepEqual(importers.map(([name]) => name), ['app.js']);
  for (const [name, code] of scripts) assert.doesNotMatch(code, /\bfetch\b/, name);
});

test('no script uses another way to send data, or cookies', () => {
  assert.ok(scripts.length > 0);
  for (const [name, code] of scripts) {
    assert.doesNotMatch(code, /XMLHttpRequest|WebSocket|sendBeacon|document\.cookie/, name);
  }
});
