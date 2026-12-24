import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const site = new URL('../site/', import.meta.url);
const listed = [...readFileSync(new URL('sw.js', site), 'utf8').matchAll(/'([\w./-]+\.\w+)'/g)].map((m) => m[1]);

test('every file kept for offline use exists', () => {
  for (const file of listed) assert.ok(existsSync(new URL(file, site)), file);
});

test('every script is kept for offline use', () => {
  for (const file of readdirSync(new URL('js/', site), { recursive: true })) {
    if (file.endsWith('.js')) assert.ok(listed.includes(`js/${file.replaceAll('\\', '/')}`), file);
  }
});
