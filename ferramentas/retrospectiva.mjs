/* Lógica da retrospectiva: soma os números e monta a linha do tempo a partir do JSON. Sem HTML e sem rede. */

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const somar = (lista) => lista.reduce((total, v) => total + v.quantidade, 0);

export const totalDeVersoes = (dados) => somar(dados.versoesMarcadas);

/** Doze meses, inclusive os vazios: cada um com o total e os projetos que marcaram versão nele. */
export function versoesPorMes(dados) {
  return MESES.map((nome, i) => {
    const projetos = dados.versoesMarcadas.filter((v) => v.mes === i + 1);
    return { mes: i + 1, nome, total: somar(projetos), projetos };
  });
}

/** Os números da abertura, na ordem do JSON. Recusa número sem fonte e total que não fecha com as parcelas. */
export function montarNumeros(dados) {
  return dados.numeros.map((n) => {
    if (!Number.isInteger(n.valor) || n.valor < 0) throw new Error(`Número inválido em "${n.id}"`);
    if (!n.fonte) throw new Error(`O número "${n.id}" está sem fonte`);
    if (n.id === 'versoes' && n.valor !== totalDeVersoes(dados)) {
      throw new Error(`"versoes" diz ${n.valor}, mas as parcelas somam ${totalDeVersoes(dados)}`);
    }
    return { ...n };
  });
}

/** Marcos em ordem de data, com os totais no lugar das {chaves} e os projetos citados já resolvidos. */
export function montarLinhaDoTempo(dados) {
  const totais = { versoes: totalDeVersoes(dados), versoesDezembro: versoesPorMes(dados)[11].total };
  return dados.linhaDoTempo
    .map((marco) => {
      if (!/^\d{4}-(0[1-9]|1[0-2])(-\d{2})?$/.test(marco.inicio)) throw new Error(`Data inválida em "${marco.titulo}"`);
      if (!marco.inicio.startsWith(`${dados.ano}-`)) throw new Error(`"${marco.titulo}" não é de ${dados.ano}`);
      const texto = marco.texto.replace(/\{(\w+)\}/g, (_, chave) => {
        if (!(chave in totais)) throw new Error(`Total desconhecido: {${chave}}`);
        return totais[chave];
      });
      return { ...marco, texto, projetos: acharProjetos(dados, marco.projetos) };
    })
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

export function acharProjetos(dados, ids) {
  return ids.map((id) => {
    const projeto = dados.projetos.find((p) => p.id === id);
    if (!projeto) throw new Error(`Projeto fora dos destaques: ${id}`);
    return projeto;
  });
}

export const repositorio = (id) => `https://github.com/PatrickCaramico/${id}`;
