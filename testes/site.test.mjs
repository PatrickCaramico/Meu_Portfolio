/* Confere o que as páginas prometem: versão igual em todo lugar, arquivos que existem e nenhum formulário de fachada. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerar } from '../ferramentas/montar.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (f) => readFileSync(join(raiz, f), 'utf8');
const PAGINAS = ['index.html', 'retrospectiva-2026/index.html'];
const { version } = JSON.parse(ler('package.json'));

test('a versão mais nova do CHANGELOG é a do package.json', () => {
  assert.equal(ler('CHANGELOG.md').match(/^## (\S+)/m)[1], version);
});

test('a página inicial leva à retrospectiva', () => {
  assert.ok(ler('index.html').includes('href="./retrospectiva-2026/"'));
});

test('os arquivos gerados estão em dia com o JSON (se falhar: npm run montar)', () => {
  for (const [arquivo, conteudo] of Object.entries(gerar())) assert.ok(ler(arquivo).replace(/\r\n/g, '\n') === conteudo, arquivo);
});

test('retrospectiva: cada número leva a fonte no código, e só projeto com demo ganha o link', () => {
  const html = ler('retrospectiva-2026/index.html');
  assert.equal(html.match(/<!-- Fonte: /g).length, 4);
  assert.equal(html.match(/Abrir a demo/g).length, 5);
});

for (const pagina of PAGINAS) {
  const html = ler(pagina);

  test(`${pagina}: o rodapé mostra a versão atual`, () => {
    assert.ok(html.includes(`versão ${version}<`));
  });

  test(`${pagina}: todo arquivo citado existe`, () => {
    const locais = [...html.matchAll(/(?:src|href)="(\.{1,2}\/[^"#?]*)/g)].map((m) => m[1]);
    assert.ok(locais.length > 0);
    for (const l of locais) assert.ok(existsSync(join(raiz, dirname(pagina), l)), l);
  });

  test(`${pagina}: toda âncora leva a um ponto da página`, () => {
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), id);
  });

  test(`${pagina}: não há formulário nem texto de exemplo`, () => {
    assert.doesNotMatch(html, /<form|lorem ipsum|seu-?email@|example\.com/i);
  });
}
