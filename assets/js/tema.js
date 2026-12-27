/* Aplica o tema antes do primeiro desenho, para a tela não piscar na cor errada.
   Carregue no <head>, sem defer. O padrão é o escuro; "claro" e "sistema" são escolhas de quem visita.
   Também marca <html class="js">: sem JavaScript, nada fica escondido esperando animação. */
(() => {
  'use strict';
  const root = document.documentElement;
  const claroNoSistema = window.matchMedia('(prefers-color-scheme: light)');
  const OPCOES = ['escuro', 'claro', 'sistema'];
  const ANTIGAS = { dark: 'escuro', light: 'claro' }; // valores gravados até a versão 4.0.0
  let escolha = 'escuro';

  const pintar = () => {
    const claro = escolha === 'claro' || (escolha === 'sistema' && claroNoSistema.matches);
    root.dataset.theme = claro ? 'light' : 'dark';
    root.dataset.escolha = escolha;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', claro ? '#f7f8fa' : '#0b0e13');
  };

  root.classList.add('js');
  try {
    const salvo = localStorage.getItem('theme');
    const lido = ANTIGAS[salvo] || salvo;
    if (OPCOES.includes(lido)) escolha = lido;
  } catch (e) { /* modo privado */ }
  pintar();
  claroNoSistema.addEventListener('change', pintar);

  window.tema = {
    opcoes: OPCOES,
    get escolha() { return escolha; },
    escolher(nova) {
      escolha = nova;
      pintar();
      try { localStorage.setItem('theme', nova); } catch (e) { /* modo privado */ }
    }
  };
})();
