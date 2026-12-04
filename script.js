/* EU+ | Curso Executivo de Liderança
   Lógica comum do site estático. O progresso fica no navegador do aluno. */
(function () {
  'use strict';

  const STORAGE_KEY = 'euplus.executivo.v2';
  const TOTAL_MODULOS = 8;
  const LIMIAR_APROVACAO = 0.7;

  function lerEstado() {
    try {
      return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (erro) {
      console.warn('Não foi possível ler o progresso salvo neste navegador.', erro);
      return {};
    }
  }

  function salvarEstado(estado) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
      return true;
    } catch (erro) {
      console.warn('Não foi possível salvar o progresso neste navegador.', erro);
      return false;
    }
  }

  const Progresso = {
    get: lerEstado,
    getModulosConcluidos() {
      const estado = lerEstado();
      return Object.keys(estado.modulos || {}).filter((n) => estado.modulos[n]?.concluido).length;
    },
    getPorcentagem() {
      return Math.round((this.getModulosConcluidos() / TOTAL_MODULOS) * 100);
    },
    concluirModulo(numero, acertos, total) {
      const estado = lerEstado();
      estado.modulos = estado.modulos || {};
      estado.modulos[String(numero)] = {
        concluido: true,
        acertos,
        total,
        porcentagem: Math.round((acertos / total) * 100),
        data: new Date().toISOString()
      };
      return salvarEstado(estado);
    },
    registrarAvaliacao(nome, resultado) {
      const estado = lerEstado();
      estado.avaliacoes = estado.avaliacoes || {};
      estado.avaliacoes[nome] = {
        concluida: true,
        resultado,
        data: new Date().toISOString()
      };
      return salvarEstado(estado);
    },
    podeEmitirCertificado() {
      const estado = lerEstado();
      const todosModulos = Array.from({ length: TOTAL_MODULOS }, (_, i) => String(i + 1))
        .every((n) => estado.modulos?.[n]?.concluido);
      return todosModulos && Boolean(estado.avaliacoes?.disc?.concluida) && Boolean(estado.avaliacoes?.diagnostico?.concluida);
    },
    itensPendentes() {
      const estado = lerEstado();
      const pendentes = [];
      for (let n = 1; n <= TOTAL_MODULOS; n += 1) {
        if (!estado.modulos?.[String(n)]?.concluido) pendentes.push(`Módulo ${n}`);
      }
      if (!estado.avaliacoes?.disc?.concluida) pendentes.push('Teste de perfil comportamental');
      if (!estado.avaliacoes?.diagnostico?.concluida) pendentes.push('Diagnóstico de competências');
      return pendentes;
    }
  };

  window.ProgressoCurso = Progresso;

  function mostrarSecao(nome, atualizarHistorico) {
    const secoes = Array.from(document.querySelectorAll('main .secao'));
    if (!secoes.length) return;
    const alvo = document.getElementById(nome);
    if (!alvo || !alvo.classList.contains('secao')) return;
    secoes.forEach((secao) => {
      const ativa = secao === alvo;
      secao.classList.toggle('visivel', ativa);
      secao.hidden = !ativa;
      secao.setAttribute('aria-hidden', String(!ativa));
    });
    document.querySelectorAll('[data-secao]').forEach((link) => {
      const ativo = link.dataset.secao === nome;
      link.classList.toggle('ativo', ativo);
      if (ativo) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (atualizarHistorico !== false && window.history?.pushState && window.location.hash !== `#${encodeURIComponent(nome)}`) {
      window.history.pushState(null, '', `#${encodeURIComponent(nome)}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    atualizarPaginaInicial();
  }

  window.mostrarSecao = mostrarSecao;

  function atualizarPaginaInicial() {
    const barra = document.getElementById('barraProgresso');
    if (barra) {
      const porcentagem = Progresso.getPorcentagem();
      barra.style.width = `${porcentagem}%`;
      barra.setAttribute('aria-valuenow', String(porcentagem));
      barra.textContent = `${porcentagem}%`;
    }
    const resumo = document.getElementById('resumoProgresso');
    if (resumo) resumo.textContent = `${Progresso.getModulosConcluidos()} de ${TOTAL_MODULOS} módulos concluídos`;

    const status = document.getElementById('statusCertificado');
    if (status) {
      if (Progresso.podeEmitirCertificado()) {
        status.textContent = 'Requisitos concluídos. Seu certificado está disponível.';
        status.classList.add('status-sucesso');
        status.classList.remove('status-pendente');
      } else {
        status.textContent = `Ainda faltam: ${Progresso.itensPendentes().join(', ')}.`;
        status.classList.add('status-pendente');
        status.classList.remove('status-sucesso');
      }
    }
  }

  function extrairExplicacao(feedback) {
    if (!feedback) return '';
    const clon = feedback.cloneNode(true);
    clon.querySelectorAll('strong').forEach((item) => item.remove());
    return clon.textContent.replace(/^\s*✅\s*Correto!\s*/i, '').replace(/^\s*❌\s*Incorreto\.\s*/i, '').trim();
  }

  function inicializarQuiz() {
    const area = document.querySelector('.area-quiz');
    if (!area) return;
    const perguntas = Array.from(area.querySelectorAll('.pergunta-quiz'));
    const opcoes = Array.from(area.querySelectorAll('.opcao-quiz'));
    if (!perguntas.length || !opcoes.length) return;

    let respondidas = 0;
    let acertos = 0;
    const botaoConcluir = area.querySelector('.botao-concluir');
    const status = area.querySelector('.quiz-status') || document.createElement('p');
    if (!status.classList.contains('quiz-status')) {
      status.className = 'quiz-status';
      status.setAttribute('role', 'status');
      area.insertBefore(status, perguntas[0]);
    }
    status.textContent = `0 de ${perguntas.length} questões respondidas. Para concluir, acerte pelo menos ${Math.ceil(perguntas.length * LIMIAR_APROVACAO)}.`;
    if (botaoConcluir) {
      botaoConcluir.disabled = true;
      botaoConcluir.setAttribute('aria-disabled', 'true');
      botaoConcluir.addEventListener('click', (evento) => {
        evento.preventDefault();
        concluirModulo();
      });
    }

    opcoes.forEach((opcao) => {
      opcao.setAttribute('role', 'button');
      opcao.setAttribute('tabindex', '0');
      opcao.setAttribute('aria-pressed', 'false');
      const responder = () => {
        const pergunta = opcao.closest('.pergunta-quiz');
        if (!pergunta || pergunta.classList.contains('respondida')) return;
        pergunta.classList.add('respondida');
        respondidas += 1;
        const correta = opcao.dataset.correta === 'true';
        if (correta) acertos += 1;
        pergunta.querySelectorAll('.opcao-quiz').forEach((item) => {
          item.setAttribute('aria-pressed', String(item === opcao));
          item.classList.add('opcao-bloqueada');
        });
        opcao.classList.add(correta ? 'opcao-correta' : 'opcao-errada');
        const opcaoCorreta = pergunta.querySelector('[data-correta="true"]');
        if (!correta && opcaoCorreta) opcaoCorreta.classList.add('opcao-correta');

        const feedback = pergunta.querySelector('.feedback');
        if (feedback) {
          const explicacao = extrairExplicacao(feedback);
          const respostaCorreta = opcaoCorreta?.textContent.trim() || '';
          feedback.textContent = correta
            ? `Correto. ${explicacao}`
            : `Ainda não. A resposta mais adequada é: “${respostaCorreta}”. ${explicacao}`;
          feedback.className = `feedback ${correta ? 'feedback-correto' : 'feedback-errado'}`;
          feedback.style.display = 'block';
          feedback.setAttribute('role', 'status');
        }
        status.textContent = `${respondidas} de ${perguntas.length} questões respondidas. Acertos: ${acertos}.`;
        if (respondidas === perguntas.length && botaoConcluir) {
          botaoConcluir.disabled = false;
          botaoConcluir.removeAttribute('aria-disabled');
          botaoConcluir.focus();
        }
      };
      opcao.addEventListener('click', responder);
      opcao.addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') {
          evento.preventDefault();
          responder();
        }
      });
    });

    window.concluirModulo = function () {
      if (respondidas < perguntas.length) {
        status.textContent = 'Responda todas as questões antes de concluir.';
        return;
      }
      const minimo = Math.ceil(perguntas.length * LIMIAR_APROVACAO);
      if (acertos < minimo) {
        status.textContent = `Você acertou ${acertos} de ${perguntas.length}. Revise o conteúdo e tente novamente; são necessários ${minimo} acertos.`;
        let repetir = area.querySelector('.botao-refazer-quiz');
        if (!repetir) {
          repetir = document.createElement('button');
          repetir.type = 'button';
          repetir.className = 'botao botao-secundario botao-refazer-quiz';
          repetir.textContent = 'Refazer atividade';
          repetir.addEventListener('click', () => window.location.reload());
          area.appendChild(repetir);
        }
        repetir.focus();
        return;
      }

      const numero = Number(document.body.dataset.modulo || area.dataset.modulo || 0);
      if (numero) Progresso.concluirModulo(numero, acertos, perguntas.length);
      const conclusao = document.getElementById('mensagemConcluido') || document.getElementById('conclusaoCurso') || document.querySelector('.concluido-mensagem, .conclusao-curso, .mensagem-concluido');
      if (conclusao && area.contains(conclusao)) {
        area.parentNode.insertBefore(conclusao, area.nextSibling);
      }
      area.hidden = true;
      area.style.display = 'none';
      if (conclusao) {
        conclusao.hidden = false;
        conclusao.style.display = 'block';
        conclusao.setAttribute('tabindex', '-1');
        conclusao.focus();
      }
      atualizarPaginaInicial();
    };
  }

  function certificadoElegivel() {
    const aviso = document.getElementById('avisoCertificado');
    const botao = document.getElementById('botaoGerarCertificado');
    const elegivel = Progresso.podeEmitirCertificado();
    if (aviso) {
      aviso.textContent = elegivel
        ? 'Parabéns: os módulos e as duas autoavaliações estão concluídos neste navegador.'
        : `O certificado será liberado após concluir: ${Progresso.itensPendentes().join(', ')}.`;
      aviso.className = elegivel ? 'aviso status-sucesso' : 'aviso status-pendente';
    }
    if (botao) botao.disabled = !elegivel;
    return elegivel;
  }

  window.gerarCertificado = function () {
    if (!certificadoElegivel()) return;
    const campo = document.getElementById('nomeCompleto');
    const nome = (campo?.value || '').trim();
    if (nome.length < 3) {
      window.alert('Digite seu nome completo para gerar o certificado.');
      campo?.focus();
      return;
    }
    const data = new Date().toLocaleDateString('pt-BR');
    const exibirNome = document.getElementById('exibirNome');
    const exibirData = document.getElementById('exibirData');
    if (exibirNome) exibirNome.textContent = nome;
    if (exibirData) exibirData.textContent = data;
    const form = document.getElementById('painelFormulario');
    const certificado = document.getElementById('certificado');
    const botoes = document.getElementById('botoesAcao');
    if (form) form.hidden = true;
    if (certificado) { certificado.hidden = false; certificado.focus(); }
    if (botoes) botoes.hidden = false;
  };

  window.alterarNome = function () {
    const form = document.getElementById('painelFormulario');
    const certificado = document.getElementById('certificado');
    const botoes = document.getElementById('botoesAcao');
    if (form) form.hidden = false;
    if (certificado) certificado.hidden = true;
    if (botoes) botoes.hidden = true;
    document.getElementById('nomeCompleto')?.focus();
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-secao]').forEach((link) => {
      link.addEventListener('click', (evento) => {
        evento.preventDefault();
        mostrarSecao(link.dataset.secao);
      });
    });
    window.addEventListener('popstate', () => {
      const secao = decodeURIComponent(window.location.hash.slice(1)) || 'inicio';
      mostrarSecao(secao, false);
    });
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash && document.getElementById(hash)?.classList.contains('secao')) mostrarSecao(hash, false);
    else if (document.querySelector('main .secao')) mostrarSecao('inicio', false);
    inicializarQuiz();
    certificadoElegivel();
    atualizarPaginaInicial();
  });
})();
