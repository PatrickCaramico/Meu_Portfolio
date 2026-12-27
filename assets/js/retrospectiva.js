/* Copiar o link da retrospectiva. Se o navegador não deixar, seleciona o endereço para copiar à mão. */
(() => {
  'use strict';
  const botao = document.getElementById('copiar');
  const link = document.getElementById('link');
  const aviso = document.getElementById('aviso');

  botao.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.href);
      aviso.textContent = 'Link copiado.';
    } catch (e) {
      window.getSelection().selectAllChildren(link);
      aviso.textContent = 'O navegador não deixou copiar. O endereço está selecionado: use copiar.';
    }
  });
})();
