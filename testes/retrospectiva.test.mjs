import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { acharProjetos, montarLinhaDoTempo, montarNumeros, repositorio, totalDeVersoes, versoesPorMes } from '../ferramentas/retrospectiva.mjs';

const texto = readFileSync(new URL('../dados/retrospectiva-2026.json', import.meta.url), 'utf8');
const dados = JSON.parse(texto);
const copia = (mudar) => { const d = structuredClone(dados); mudar(d); return d; };

test('números: os valores conferidos, cada um com a sua fonte', () => {
  const n = montarNumeros(dados);
  assert.deepEqual(n.map((x) => [x.id, x.valor]), [['repositorios', 52], ['ativos', 14], ['criados', 9], ['versoes', 22]]);
  for (const x of n) assert.ok(x.fonte.includes('27/12/2026'), x.id);
});

test('números recontados: repositórios e versões do IA_Jarvis trazem o método da contagem', () => {
  assert.match(dados.numeros.find((n) => n.id === 'repositorios').metodo, /dão 52\./);
  assert.match(dados.outraRegua.metodo, /161 \+ 6 = 167/);
});

test('números: um total que não fecha com as parcelas é recusado', () => {
  assert.throws(() => montarNumeros(copia((d) => { d.versoesMarcadas[0].quantidade = 2; })), /somam 23/);
});

test('números: sem fonte ou com valor quebrado é recusado', () => {
  assert.throws(() => montarNumeros(copia((d) => { delete d.numeros[0].fonte; })), /sem fonte/);
  assert.throws(() => montarNumeros(copia((d) => { d.numeros[0].valor = '14'; })), /inválido/);
});

test('versões: 22 no ano, 4 em março e 18 em dezembro, com os meses vazios à mostra', () => {
  assert.equal(totalDeVersoes(dados), 22);
  assert.deepEqual(versoesPorMes(dados).map((m) => m.total), [0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 18]);
});

test('versões: o IA_Jarvis não entra na soma das tags, e a nota mostra a outra régua', () => {
  assert.match(dados.outraRegua.texto, /167 entre novembro e dezembro/);
  assert.ok(!dados.versoesMarcadas.some((v) => v.projeto === 'IA_Jarvis'));
});

test('linha do tempo: em ordem de data, mesmo se o JSON estiver fora de ordem', () => {
  const esperado = ['2026-03', '2026-04', '2026-11-09', '2026-12-26'];
  assert.deepEqual(montarLinhaDoTempo(dados).map((m) => m.inicio), esperado);
  assert.deepEqual(montarLinhaDoTempo(copia((d) => d.linhaDoTempo.reverse())).map((m) => m.inicio), esperado);
});

test('linha do tempo: os totais do texto vêm da soma', () => {
  assert.match(montarLinhaDoTempo(dados).at(-1).texto, /concentrou 18 das 22 versões/);
  assert.throws(() => montarLinhaDoTempo(copia((d) => { d.linhaDoTempo[0].texto = '{nada}'; })), /desconhecido/);
});

test('linha do tempo: data inválida, de outro ano ou projeto desconhecido é recusado', () => {
  for (const inicio of ['2026-13', 'março', '2025-11-17']) {
    assert.throws(() => montarLinhaDoTempo(copia((d) => { d.linhaDoTempo[0].inicio = inicio; })), undefined, inicio);
  }
  assert.throws(() => acharProjetos(dados, ['Outro']), /Outro/);
});

test('projetos: os seis aprovados, na ordem, com aprendizado e só endereços https', () => {
  assert.deepEqual(dados.projetos.map((p) => p.id), ['IA_Jarvis', 'Girando', 'Casa_em_Dia', 'Meu_2027', 'Sistema_Inventario', 'FocoWave']);
  for (const p of dados.projetos) {
    assert.ok(p.aprendizado && p.resolve && p.capa.alt, p.id);
    assert.ok(p.demo === null || p.demo.startsWith('https://'), p.id);
  }
  assert.equal(dados.projetos.find((p) => p.id === 'Sistema_Inventario').demo, null);
  assert.equal(repositorio('Girando'), 'https://github.com/PatrickCaramico/Girando');
});

test('o site de evento aparece só de forma genérica, sem link nem projeto', () => {
  const evento = dados.linhaDoTempo.find((m) => m.inicio === '2026-04');
  assert.deepEqual(evento.projetos, []);
  assert.doesNotMatch(evento.texto, /https?:|github/i);
});
