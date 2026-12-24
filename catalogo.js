/* Renderiza os metadados públicos do catálogo sem HTML vindo do JSON. */
(function () {
  'use strict';

  function criarCartao(curso) {
    const article = document.createElement('article');
    const disponivel = curso.disponivel === true && typeof curso.url === 'string' && curso.url.length > 0;
    article.className = disponivel ? 'cartao-curso' : 'cartao-curso cartao-somente-titulo';
    if (disponivel && (curso.gratuito || curso.duracao)) {
      const etiqueta = document.createElement('p');
      etiqueta.className = 'etiqueta-curso';
      etiqueta.textContent = `${curso.gratuito ? 'CURSO GRATUITO' : 'CURSO'}${curso.duracao ? ` · ${curso.duracao}` : ''}`;
      article.append(etiqueta);
    }
    const titulo = document.createElement('h3');
    titulo.textContent = curso.titulo || 'Curso';
    article.append(titulo);
    if (curso.descricao) {
      const descricao = document.createElement('p');
      descricao.textContent = curso.descricao;
      article.append(descricao);
    }
    if (disponivel) {
      const link = document.createElement('a');
      link.className = 'botao-catalogo';
      link.href = curso.url;
      link.textContent = 'Acessar curso →';
      article.append(link);
    }
    return article;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('listaCursos');
    if (!container) return;
    try {
      const resposta = await fetch('catalogo-cursos.json', { cache: 'no-store' });
      if (!resposta.ok) throw new Error('Catálogo indisponível');
      const dados = await resposta.json();
      const resumo = dados.resumoTrilha;
      if (resumo && typeof resumo === 'object') {
        const indicadores = [
          ['totalCursos', '[data-total-cursos]'],
          ['totalModulos', '[data-total-modulos]'],
          ['cargaHorariaEstimada', '[data-carga-estimada]'],
        ];
        for (const [campo, seletor] of indicadores) {
          const no = document.querySelector(seletor);
          if (no && resumo[campo] !== undefined && resumo[campo] !== null) no.textContent = String(resumo[campo]);
        }
      }
      const cursos = Array.isArray(dados.cursos) ? dados.cursos.filter((curso) => typeof curso.titulo === 'string' && curso.titulo.trim()) : [];
      if (!cursos.length) return;
      container.replaceChildren(...cursos.map(criarCartao));
    } catch (erro) {
      // Os cartões estáticos da página continuam disponíveis se o JSON falhar.
      console.warn('Não foi possível atualizar os cursos do catálogo.', erro);
    }
  });
})();
