import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { generate, pickFrom } from '../src/server.js';

test('hex produces only [0-9a-f]', () => {
  const s = generate({ length: 64, alphabet: 'hex' });
  assert.equal(s.length, 64);
  assert.match(s, /^[0-9a-f]+$/);
});

test('numeric produces only digits', () => {
  const s = generate({ length: 16, alphabet: 'numeric' });
  assert.match(s, /^\d+$/);
});

test('alphanumeric produces only [A-Za-z0-9]', () => {
  const s = generate({ length: 50, alphabet: 'alphanumeric' });
  assert.match(s, /^[A-Za-z0-9]+$/);
});

test('urlsafe avoids +/=', () => {
  const s = generate({ length: 200, alphabet: 'urlsafe' });
  assert.equal(/[+/=]/.test(s), false);
});

test('custom alphabet', () => {
  const s = generate({ length: 20, alphabet: 'custom', custom: 'ATCG' });
  assert.match(s, /^[ATCG]+$/);
});

test('rejects length out of range', () => {
  assert.throws(() => generate({ length: 0 }));
  assert.throws(() => generate({ length: 5000 }));
});

test('rejects non-integer length', () => {
  assert.throws(() => generate({ length: 1.5 }), /integer/);
  assert.throws(() => generate({ length: NaN }), /integer/);
  assert.throws(() => generate({ length: Infinity }));
});

test('alpha produces only [A-Za-z]', () => {
  const s = generate({ length: 40, alphabet: 'alpha' });
  assert.equal(s.length, 40);
  assert.match(s, /^[A-Za-z]+$/);
});

test('base64 produces only standard base64 chars', () => {
  const s = generate({ length: 100, alphabet: 'base64' });
  assert.match(s, /^[A-Za-z0-9+/]+$/);
});

test('rejects empty custom alphabet', () => {
  assert.throws(() => generate({ length: 8, alphabet: 'custom', custom: '' }));
});

test('strings are unique', () => {
  const set = new Set();
  for (let i = 0; i < 100; i++) set.add(generate({ length: 32 }));
  assert.equal(set.size, 100);
});

test('pickFrom rejects empty and oversized alphabets', () => {
  assert.throws(() => pickFrom('', 4), /empty alphabet/);
  assert.throws(() => pickFrom('x'.repeat(257), 4), /<= 256/);
});

test('uniform: each char in small alphabet appears across many samples', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    for (const c of generate({ length: 10, alphabet: 'custom', custom: 'ATCG' })) {
      seen.add(c);
    }
  }
  assert.equal(seen.size, 4);
});
