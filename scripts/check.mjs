// Validação estrutural do site. Execute com: node scripts/check.mjs
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root, path), 'utf8');
const home = read('index.html');
const detail = read('tratamento.html');
const data = { window: {} };
vm.runInNewContext(read('treatments.js'), data);
const treatments = data.window.OFFICEDENTE_TREATMENTS;

assert.equal(treatments.length, 8);
assert.deepEqual(
  [...home.matchAll(/data-treatment="([^"]+)"/g)].map(match => match[1]),
  Array.from(treatments, item => item.id),
  'O carrossel deve acompanhar o catálogo de tratamentos.'
);
for (const item of treatments) {
  assert.ok(item.name && item.summary && item.description);
  assert.equal(item.steps.length, 3);
  assert.ok(Array.isArray(item.professionals));
}
assert.ok(home.includes('href="#avaliacoes"'));
assert.ok(home.includes('id="avaliacoes"'));
assert.ok(detail.includes('id="procedures-section"'));
assert.ok(read('assets/js/treatment.js').includes("requestedId === 'clareamento'"));
for (const file of ['assets/js/home.js', 'assets/js/treatment.js', 'treatments.js']) {
  new vm.Script(read(file), { filename: file });
}
for (const file of ['index.html', 'tratamento.html', 'privacidade.html']) {
  const html = read(file);
  for (const match of html.matchAll(/(?:src|poster|data-video-src|href)="([^"]+)"/g)) {
    const url = match[1];
    if (/^(https?:|#|mailto:|tel:)/.test(url)) continue;
    const path = url.split(/[?#]/)[0];
    if (path) assert.ok(existsSync(resolve(root, path)), 'Arquivo ausente: ' + path);
  }
}
JSON.parse(read('vercel.json'));
console.log('Validação estrutural concluída: 8 especialidades, arquivos locais, scripts e configuração.');
