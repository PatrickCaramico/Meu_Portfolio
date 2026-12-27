/* Monta retrospectiva-2026/index.html e o cartão de compartilhar a partir de dados/retrospectiva-2026.json: npm run montar.
   O resultado vai para o repositório. A página não busca nada quando abre, e um teste avisa se ela ficar atrás do JSON. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acharProjetos, montarLinhaDoTempo, montarNumeros, repositorio, versoesPorMes } from './retrospectiva.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (f) => readFileSync(join(raiz, f), 'utf8').replace(/\r\n/g, '\n');

export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const comentario = (t) => `<!-- Fonte: ${esc(t).replace(/--+/g, '-')} -->`;
const icone = (nome) => `<svg class="icon" aria-hidden="true"><use href="#i-${nome}"></use></svg>`;
const fora = 'target="_blank" rel="noopener noreferrer"';
const novaAba = (de) => `<span class="sr-only"> ${esc(de)} (abre em nova aba)</span>`;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function regua(dados) {
  const meses = versoesPorMes(dados);
  const colunas = meses.map((m) => {
    const dica = `${m.nome}: ${m.total ? plural(m.total, 'versão marcada', 'versões marcadas') : 'nenhuma versão marcada'}`;
    return `              <div class="mes" title="${dica}">${m.total ? `<b>${m.total}</b>` : ''}${'<i></i>'.repeat(m.total)}<span>${m.nome.slice(0, 3)}</span></div>`;
  });
  const faixas = dados.semTag.map((f) => `              <div class="faixa" style="grid-column: ${f.de} / ${f.ate + 1}">${esc(f.nome)}</div>`);
  return [...colunas, ...faixas].join('\n');
}

function tabela(dados) {
  const linhas = versoesPorMes(dados).filter((m) => m.total).flatMap((m) => m.projetos.map((p) => `                <tr><td>${m.nome}</td><td>${esc(p.nome)}</td><td>${p.quantidade}</td></tr>`));
  const faixas = dados.semTag.map((f) => `${esc(f.nome)}, de ${versoesPorMes(dados)[f.de - 1].nome} a ${versoesPorMes(dados)[f.ate - 1].nome}`).join('; ');
  return `<table>
                <caption class="sr-only">Versões marcadas em ${dados.ano}, por mês e projeto</caption>
                <thead><tr><th scope="col">Mês</th><th scope="col">Projeto</th><th scope="col">Versões</th></tr></thead>
                <tbody>
${linhas.join('\n')}
                </tbody>
              </table>
              <p>Trabalho sem tags: ${faixas}.</p>`;
}

const atalhos = (projetos) => projetos.length
  ? `<ul class="atalhos" aria-label="Projetos citados">${projetos.map((p) => `<li><a href="#${p.id}">${esc(p.nome)}</a></li>`).join('')}</ul>`
  : '';

const marco = (m) => `            <li class="marco reveal">
              <p class="marco__quando">${esc(m.quando)}</p>
              <div class="marco__corpo">
                <h3>${esc(m.titulo)}</h3>
                <p>${esc(m.texto)}</p>
                ${atalhos(m.projetos)}
              </div>
            </li>`;

const cartao = (p) => `            <li class="card reveal" id="${p.id}">
              <img class="card__img" src="../assets/images/projetos/${p.capa.arquivo}" alt="${esc(p.capa.alt)}" width="800" height="500" loading="lazy" decoding="async" />
              <div class="card__body">
                <h3 class="card__title">${esc(p.nome)}</h3>
                <p class="card__quando">${esc(p.periodo)}</p>
                <p class="card__text">${esc(p.resolve)}</p>
                <ul class="tags" aria-label="Tecnologias: ${esc(p.nome)}">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
                <div class="aprendi">
                  <h4>O que aprendi</h4>
                  <p>${esc(p.aprendizado)}</p>
                </div>
                <div class="card__links">
${p.demo ? `                  <a class="btn btn--primary btn--sm" href="${esc(p.demo)}" ${fora}>Abrir a demo ${icone('external')}${novaAba(`do projeto ${p.nome}`)}</a>\n` : ''}                  <a class="btn btn--ghost btn--sm" href="${repositorio(p.id)}" ${fora}>${icone('github')} Código${novaAba(`do projeto ${p.nome}`)}</a>
                </div>
              </div>
            </li>`;

export function montarPagina(dados, { versao, icones }) {
  const titulo = `${dados.titulo} | Patrick Souza`;
  const descricao = `Retrospectiva ${dados.ano} de Patrick Souza: a linha do tempo do ano, seis projetos em destaque e o que cada um ensinou.`;
  const site = new URL('../', dados.endereco).href;
  const imagem = `${site}assets/images/retrospectiva-${dados.ano}.jpg`;
  const altImagem = `${dados.titulo}: ${dados.numeros.map((n) => `${n.valor} ${n.rotulo}`).join(', ')}`;
  const [final] = acharProjetos(dados, [dados.fechamento.projeto]);
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: dados.titulo, description: descricao, url: dados.endereco, inLanguage: 'pt-BR',
    datePublished: dados.conferidoEm, image: imagem, author: { '@type': 'Person', name: 'Patrick Souza', url: site },
    mainEntity: { '@type': 'ItemList', itemListElement: dados.projetos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nome, url: repositorio(p.id) })) }
  };
  return `<!doctype html>
<!-- Gerado por ferramentas/montar.mjs. Mude dados/retrospectiva-${dados.ano}.json e rode npm run montar. -->
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(titulo)}</title>
    <meta name="description" content="${esc(descricao)}" />
    <meta name="author" content="Patrick Souza" />
    <link rel="canonical" href="${dados.endereco}" />
    <meta name="theme-color" content="#0b0e13" />
    <meta property="og:type" content="article" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:site_name" content="Patrick Souza" />
    <meta property="og:title" content="${esc(dados.titulo)}" />
    <meta property="og:description" content="${esc(descricao)}" />
    <meta property="og:url" content="${dados.endereco}" />
    <meta property="og:image" content="${imagem}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(altImagem)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" type="image/svg+xml" href="../assets/images/favicon.svg" />
    <!-- Antes do CSS e sem defer: evita piscar no tema errado -->
    <script src="../assets/js/tema.js"></script>
    <link rel="preload" as="font" type="font/woff2" href="../assets/fonts/space-grotesk.woff2" crossorigin />
    <link rel="preload" as="font" type="font/woff2" href="../assets/fonts/inter.woff2" crossorigin />
    <link rel="stylesheet" href="../assets/css/style.css" />
    <link rel="stylesheet" href="../assets/css/retrospectiva.css" />
    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
  </head>

  <body>
    ${icones}

    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>

    <header class="header" id="header">
      <nav class="nav container" aria-label="Navegação principal">
        <a href="../" class="nav__logo">
          <span class="nav__logo-mark" aria-hidden="true">PS</span>
          <span class="nav__logo-text">Patrick Souza</span>
        </a>
        <ul class="nav__list" id="nav-menu">
          <li><a href="../#sobre" class="nav__link">Sobre</a></li>
          <li><a href="../#projetos" class="nav__link">Projetos</a></li>
          <li><a href="./" class="nav__link is-active" aria-current="page">Retrospectiva ${dados.ano}</a></li>
          <li><a href="../#stack" class="nav__link">Tecnologias</a></li>
          <li><a href="../#contato" class="nav__link">Contato</a></li>
        </ul>
        <div class="nav__actions">
          <button class="icon-btn" id="theme-toggle" type="button" aria-label="Mudar o tema">
            <svg class="icon icon--sun" aria-hidden="true"><use href="#i-sun"></use></svg>
            <svg class="icon icon--moon" aria-hidden="true"><use href="#i-moon"></use></svg>
            <svg class="icon icon--sistema" aria-hidden="true"><use href="#i-sistema"></use></svg>
          </button>
          <button class="icon-btn nav__toggle" id="nav-toggle" type="button" aria-label="Abrir menu" aria-controls="nav-menu" aria-expanded="false">
            <svg class="icon icon--open" aria-hidden="true"><use href="#i-menu"></use></svg>
            <svg class="icon icon--close" aria-hidden="true"><use href="#i-close"></use></svg>
          </button>
        </div>
      </nav>
    </header>

    <main id="conteudo">
      <section class="abertura" id="abertura" aria-labelledby="abertura-title">
        <div class="container abertura__grade">
          <div>
            <h1 class="hero__title" id="abertura-title">${esc(dados.titulo)}</h1>
            <p class="hero__lead">${esc(dados.resumo)}</p>
            <dl class="numeros">
${montarNumeros(dados).map((n) => `              ${comentario(n.fonte)}
              <div><dt>${esc(n.rotulo)}</dt><dd><strong>${n.valor}</strong><small>${esc(n.detalhe)}</small></dd></div>`).join('\n')}
            </dl>
          </div>
          <figure class="ano">
            <figcaption>As ${montarNumeros(dados).find((n) => n.id === 'versoes').valor} versões marcadas, mês a mês</figcaption>
            <div class="regua" aria-hidden="true">
${regua(dados)}
            </div>
            <p class="legenda"><span><i class="ponto"></i> uma versão marcada</span><span><i class="traco"></i> trabalho sem tags</span></p>
            <details>
              <summary>Ver em tabela</summary>
              ${tabela(dados)}
            </details>
          </figure>
        </div>
        <div class="container">
          ${comentario(dados.outraRegua.fonte)}
          <div class="nota">
            <h2>${esc(dados.outraRegua.titulo)}</h2>
            <p>${esc(dados.outraRegua.texto)}</p>
          </div>
        </div>
      </section>

      <section class="section section--alt" id="linha-do-tempo" aria-labelledby="linha-title">
        <div class="container">
          <h2 class="section__title" id="linha-title">O ano em quatro momentos</h2>
          <ol class="trilha">
${montarLinhaDoTempo(dados).map(marco).join('\n')}
          </ol>
        </div>
      </section>

      <section class="section" id="destaques" aria-labelledby="destaques-title">
        <div class="container">
          <h2 class="section__title" id="destaques-title">Seis projetos e o que cada um ensinou</h2>
          <ul class="cards">
${dados.projetos.map(cartao).join('\n')}
          </ul>
        </div>
      </section>

      <section class="section section--alt" id="mudancas" aria-labelledby="mudancas-title">
        <div class="container">
          <h2 class="section__title" id="mudancas-title">O que mudou em mim como desenvolvedor</h2>
          <ul class="mudancas">
${dados.mudancas.map((m) => `            <li>
              <h3>${esc(m.titulo)}</h3>
              <div>
                <p>${esc(m.texto)}</p>
                ${atalhos(acharProjetos(dados, m.projetos))}
              </div>
            </li>`).join('\n')}
          </ul>
        </div>
      </section>

      <section class="section" id="2027" aria-labelledby="fim-title">
        <div class="container fim">
          <div>
            <h2 class="section__title" id="fim-title">${esc(dados.fechamento.titulo)}</h2>
            <p class="section__lead">${esc(dados.fechamento.texto)}</p>
            <a class="btn btn--primary" href="${esc(final.demo)}" ${fora}>Abrir o ${esc(final.nome)} ${icone('external')}<span class="sr-only"> (abre em nova aba)</span></a>
          </div>
          <div class="compartilhar">
            <h3>Compartilhar esta retrospectiva</h3>
            <img src="../assets/images/retrospectiva-${dados.ano}.jpg" alt="${esc(altImagem)}" width="1200" height="630" loading="lazy" decoding="async" />
            <div class="compartilhar__acao">
              <a class="compartilhar__link" id="link" href="${dados.endereco}">${dados.endereco.replace('https://', '')}</a>
              <button class="btn btn--ghost btn--sm" id="copiar" type="button">Copiar o link</button>
            </div>
            <p class="compartilhar__aviso" id="aviso" role="status"></p>
          </div>
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="container"><p>© <span id="year">${dados.ano}</span> Patrick Souza · <a class="versao" href="${repositorio('Meu_Portfolio')}/blob/main/CHANGELOG.md" ${fora}>versão ${versao}<span class="sr-only">, ver o que mudou (abre em nova aba)</span></a></p></div>
    </footer>

    <script src="../assets/js/main.js" defer></script>
    <script src="../assets/js/retrospectiva.js" defer></script>
  </body>
</html>
`;
}

/** Página de 1200×630 que vira a imagem de compartilhamento. */
export const montarCartao = (dados) => `<!doctype html>
<!-- Gerado por ferramentas/montar.mjs. Capture em 1200×630 e salve em assets/images/retrospectiva-${dados.ano}.jpg. -->
<html lang="pt-BR" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="robots" content="noindex" />
    <title>Cartão da retrospectiva</title>
    <link rel="stylesheet" href="../assets/css/style.css" />
    <link rel="stylesheet" href="../assets/css/retrospectiva.css" />
  </head>
  <body class="cartao">
    <h1>${esc(dados.titulo)}</h1>
    <p class="cartao__nome">Patrick Souza</p>
    <dl class="numeros">
${montarNumeros(dados).map((n) => `      <div><dt>${esc(n.rotulo)}</dt><dd><strong>${n.valor}</strong></dd></div>`).join('\n')}
    </dl>
    <div class="regua">
${regua(dados)}
    </div>
  </body>
</html>
`;

/** O que cada arquivo gerado deve conter agora. */
export function gerar() {
  const dados = JSON.parse(ler('dados/retrospectiva-2026.json'));
  const { version: versao } = JSON.parse(ler('package.json'));
  const icones = ler('index.html').match(/<svg width="0"[\s\S]*?<\/defs>\s*<\/svg>/)[0]; // os mesmos ícones da página inicial
  return {
    [`retrospectiva-${dados.ano}/index.html`]: montarPagina(dados, { versao, icones }),
    'ferramentas/cartao.html': montarCartao(dados)
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [arquivo, conteudo] of Object.entries(gerar())) {
    mkdirSync(dirname(join(raiz, arquivo)), { recursive: true });
    writeFileSync(join(raiz, arquivo), conteudo);
    console.log(arquivo);
  }
}
