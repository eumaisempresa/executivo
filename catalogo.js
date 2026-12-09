/* Renderiza os metadados públicos do catálogo sem HTML vindo do JSON. */
(function () {
  'use strict';

  function criarCartao(curso) {
    const article = document.createElement('article');
    article.className = 'cartao-curso';
    const etiqueta = document.createElement('p');
    etiqueta.className = 'etiqueta-curso';
    etiqueta.textContent = `${curso.gratuito ? 'CURSO GRATUITO' : 'CURSO'}${curso.duracao ? ` · ${curso.duracao}` : ''}`;
    const titulo = document.createElement('h3');
    titulo.textContent = curso.titulo || 'Curso';
    const descricao = document.createElement('p');
    descricao.textContent = curso.descricao || '';
    const link = document.createElement('a');
    link.className = 'botao-catalogo';
    link.href = curso.url;
    link.textContent = 'Acessar curso →';
    article.append(etiqueta, titulo, descricao, link);
    return article;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('listaCursos');
    if (!container) return;
    try {
      const resposta = await fetch('catalogo-cursos.json', { cache: 'no-store' });
      if (!resposta.ok) throw new Error('Catálogo indisponível');
      const dados = await resposta.json();
      const cursos = Array.isArray(dados.cursos) ? dados.cursos.filter((curso) => curso.disponivel && curso.url) : [];
      if (!cursos.length) return;
      container.replaceChildren(...cursos.map(criarCartao));
    } catch (erro) {
      // O cartão estático da página continua disponível se o JSON falhar.
      console.warn('Não foi possível atualizar os cursos do catálogo.', erro);
    }
  });
})();
