/* =====================================================================
   PORTFÓLIO — Patrick Souza · interações (JavaScript puro, sem libs)
   1. Tema escuro, claro ou do sistema (com persistência)
   2. Menu mobile acessível
   3. Header com borda ao rolar
   4. Link ativo conforme a seção visível
   5. Animação de entrada ao rolar (IntersectionObserver)
   6. Ano dinâmico no rodapé
   ===================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- 1. TEMA ----------
     O tema já foi aplicado por tema.js, no <head>. Aqui só tratamos o
     botão, que passa por escuro, claro e o do sistema. */
  const themeBtn = $('#theme-toggle');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NOMES = { escuro: 'escuro', claro: 'claro', sistema: 'do sistema' };

  const proximoTema = () => {
    const { opcoes, escolha } = window.tema;
    return opcoes[(opcoes.indexOf(escolha) + 1) % opcoes.length];
  };
  const updateThemeLabel = () => {
    const texto = `Tema ${NOMES[window.tema.escolha]}. Mudar para o ${NOMES[proximoTema()]}`;
    themeBtn.setAttribute('aria-label', texto);
    themeBtn.title = texto;
  };

  themeBtn.addEventListener('click', () => {
    const apply = () => {
      window.tema.escolher(proximoTema());
      updateThemeLabel();
    };
    // Transição suave nativa, só onde existe e para quem aceita movimento
    if (document.startViewTransition && !semMovimento.matches) document.startViewTransition(apply);
    else apply();
  });
  updateThemeLabel();

  /* ---------- 2. MENU MOBILE ---------- */
  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');

  const setMenu = (open) => {
    navMenu.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };

  navToggle?.addEventListener('click', () => {
    setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
  });
  // Fecha ao clicar num link, ao apertar Esc ou ao clicar fora
  $$('.nav__link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
      setMenu(false);
      navToggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('is-open') && !e.target.closest('.nav')) setMenu(false);
  });

  /* ---------- 3. HEADER AO ROLAR ---------- */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 4. LINK ATIVO ----------
     Observa as seções e marca no menu a que está no meio da tela. */
  const links = new Map($$('.nav__link[href^="#"]').map((a) => [a.hash.slice(1), a]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          const active = a.hash.slice(1) === entry.target.id;
          a.classList.toggle('is-active', active);
          active ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  $$('main section[id]').forEach((s) => sectionObserver.observe(s));

  /* ---------- 5. ANIMAÇÃO DE ENTRADA ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target); // anima só uma vez
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 6. ANO NO RODAPÉ ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
