# Portfólio de Patrick Souza

Apresentação, projetos, tecnologias, contato e a retrospectiva do ano. HTML, CSS e JavaScript puro, sem framework e sem dependências.

**[Abrir o portfólio](https://patricksouza-portfolio.netlify.app/)** ou ir direto à **[Retrospectiva 2026](https://patricksouza-portfolio.netlify.app/retrospectiva-2026/)**

## Rodar no computador

Abra o `index.html` no navegador. Se preferir um servidor local, com Python instalado:

```bash
python -m http.server 8000
```

Depois abra <http://localhost:8000>.

## Onde mudar

| O quê | Arquivo |
| --- | --- |
| Textos, projetos e links | `index.html` |
| Cores, fontes e layout | `assets/css/style.css` (as cores ficam no começo) |
| Tema escuro, claro ou do sistema | `assets/js/tema.js` |
| Menu, botão do tema e animação de entrada | `assets/js/main.js` |
| Versão e o que mudou | `package.json`, rodapé do `index.html` e `CHANGELOG.md` |
| Capturas dos projetos | `assets/images/projetos/` (WebP, 800×500) |
| Imagem que aparece ao compartilhar o link | `assets/images/og-image.jpg` (1200×630) |
| Cache e segurança no Netlify | `_headers` |

Se o endereço do site mudar, troque-o também no começo do `index.html`: ele aparece em `canonical`, nas marcações `og:` e nos dados estruturados.

## Mudar a retrospectiva

Os textos e números ficam em `dados/retrospectiva-2026.json`, cada número com a sua fonte. Depois de mudar o arquivo, rode:

```bash
npm run montar
```

O comando refaz `retrospectiva-2026/index.html`. A página não busca dados quando abre, então não depende de nenhuma API. Rode também depois de mudar a versão no `package.json`.

Se os números mudarem, refaça a imagem de compartilhamento: abra `ferramentas/cartao.html` em uma janela de 1200×630, capture e salve em `assets/images/retrospectiva-2026.jpg`.

## Como funciona

- O tema começa escuro. O botão passa por escuro, claro e o do sistema, e a escolha fica salva no navegador.
- Sem JavaScript, todo o conteúdo e o menu continuam disponíveis.
- Quem ativa "reduzir movimento" no sistema não vê animações.
- Nada vem de outros sites: ícones, fontes e imagens estão no repositório.

## Testes

Com Node 22 ou mais novo, sem instalar nada:

```bash
npm test
```

## Licença

[MIT](LICENSE) para o código. A foto e a identidade pessoal não fazem parte da licença. As fontes Inter e Space Grotesk seguem a [SIL Open Font License](assets/fonts/OFL.txt).
