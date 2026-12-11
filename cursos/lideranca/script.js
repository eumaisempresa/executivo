/* EU+ | Curso Executivo de Liderança
   Lógica comum do site estático. O progresso fica no navegador do aluno. */
(function () {
  'use strict';

  const STORAGE_KEY = 'euplus.executivo.v2';
  const SYNC_IDENTITY_KEY = 'euplus.executivo.sync-identity.v1';
  const PROMPTED_MODULES_KEY = 'euplus.executivo.signup-prompted-modules.v1';
  const COURSE_ID = 'lideranca-executiva-001';
  const TOTAL_MODULOS = 8;
  const LIMIAR_APROVACAO = 0.7;
  let syncTimer = null;
  let syncChain = Promise.resolve();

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
      programarSincronizacao();
      return true;
    } catch (erro) {
      console.warn('Não foi possível salvar o progresso neste navegador.', erro);
      return false;
    }
  }

  function lerIdentidadeRemota() {
    try { return JSON.parse(window.localStorage.getItem(SYNC_IDENTITY_KEY) || 'null'); }
    catch (erro) { return null; }
  }

  function formatarProgressoRemoto(estado) {
    const modulos = {};
    const avaliacoes = {};
    for (let numero = 1; numero <= TOTAL_MODULOS; numero += 1) {
      if (estado.modulos?.[String(numero)]?.concluido === true) modulos[String(numero)] = { concluido: true };
    }
    if (estado.avaliacoes?.disc?.concluida === true) avaliacoes.disc = { concluida: true };
    if (estado.avaliacoes?.diagnostico?.concluida === true) avaliacoes.diagnostico = { concluida: true };
    return { modulos, avaliacoes };
  }

  function backendPronto() {
    return window.EUPlusBackendConfig?.syncEnabled === true && typeof window.EUPlusBackend?.call === 'function';
  }

  function mostrarEstadoSincronizacao(mensagem, erro) {
    const status = document.getElementById('statusSincronizacao');
    if (!status) return;
    status.textContent = mensagem;
    status.className = erro ? 'aviso-sincronizacao status-erro' : 'aviso-sincronizacao';
    status.hidden = false;
  }

  function programarSincronizacao() {
    if (!backendPronto() || !lerIdentidadeRemota()) return;
    window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(() => {
      syncChain = syncChain.then(enviarProgressoRemoto).catch((erro) => {
        mostrarEstadoSincronizacao(`Não foi possível sincronizar agora: ${erro.message}`, true);
      });
    }, 500);
  }

  async function enviarProgressoRemoto() {
    const identidade = lerIdentidadeRemota();
    if (!identidade || !backendPronto()) return;
    await window.EUPlusBackend.call('saveProgress', {
      courseId: COURSE_ID,
      recordId: identidade.recordId,
      accessKey: identidade.accessKey,
      consent: true,
      emailConsent: identidade.emailConsent === true,
      email: identidade.emailConsent === true ? identidade.email : '',
      progress: formatarProgressoRemoto(lerEstado())
    });
    mostrarEstadoSincronizacao('Progresso sincronizado. Seus dados continuam opcionais e podem ser apagados por você.', false);
  }

  function unirProgressoRemoto(progressoRemoto) {
    const estado = lerEstado();
    estado.modulos = estado.modulos || {};
    estado.avaliacoes = estado.avaliacoes || {};
    for (let numero = 1; numero <= TOTAL_MODULOS; numero += 1) {
      const chave = String(numero);
      if (progressoRemoto.modulos?.[chave]?.concluido === true) {
        estado.modulos[chave] = { ...(estado.modulos[chave] || {}), concluido: true };
      }
    }
    ['disc', 'diagnostico'].forEach((nome) => {
      if (progressoRemoto.avaliacoes?.[nome]?.concluida === true) {
        estado.avaliacoes[nome] = { ...(estado.avaliacoes[nome] || {}), concluida: true };
      }
    });
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(estado)); }
    catch (erro) { console.warn('Não foi possível atualizar o progresso neste navegador.', erro); }
    return estado;
  }

  const Progresso = {
    get: lerEstado,
    getModulosConcluidos() {
      const estado = lerEstado();
      return Array.from({ length: TOTAL_MODULOS }, (_, i) => String(i + 1))
        .filter((n) => estado.modulos?.[n]?.concluido).length;
    },
    moduloConcluido(numero) {
      return Boolean(lerEstado().modulos?.[String(numero)]?.concluido);
    },
    avaliacaoConcluida(nome) {
      return Boolean(lerEstado().avaliacoes?.[nome]?.concluida);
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

    document.querySelectorAll('[data-status-modulo]').forEach((item) => {
      const numero = Number(item.dataset.statusModulo);
      const concluido = Progresso.moduloConcluido(numero);
      const estado = item.querySelector('.estado-modulo');
      if (estado) estado.textContent = concluido ? 'Concluído' : 'Pendente';
      item.classList.toggle('modulo-concluido', concluido);
      item.classList.toggle('modulo-pendente', !concluido);
    });

    const statusDisc = Progresso.avaliacaoConcluida('disc');
    const statusDiagnostico = Progresso.avaliacaoConcluida('diagnostico');
    [['statusDisc', statusDisc], ['statusDiagnostico', statusDiagnostico]].forEach(([id, concluido]) => {
      const elemento = document.getElementById(id);
      if (!elemento) return;
      elemento.textContent = concluido ? 'Concluída' : 'Pendente';
      elemento.classList.toggle('requisito-concluido', concluido);
      elemento.classList.toggle('requisito-pendente', !concluido);
    });
    [['statusDiscCartao', statusDisc], ['statusDiagnosticoCartao', statusDiagnostico]].forEach(([id, concluido]) => {
      const elemento = document.getElementById(id);
      if (elemento) elemento.textContent = concluido
        ? 'Requisito do certificado: concluído.'
        : 'Requisito do certificado: pendente. Responda todas as questões para concluir.';
    });

    const status = document.getElementById('statusCertificado');
    const listaPendencias = document.getElementById('pendenciasCertificado');
    if (listaPendencias) {
      listaPendencias.replaceChildren();
      Progresso.itensPendentes().forEach((item) => {
        const linha = document.createElement('li');
        const ancora = document.createElement('a');
        ancora.textContent = item;
        if (item.startsWith('Módulo ')) {
          const numero = Number(item.replace('Módulo ', ''));
          ancora.href = `modulos/modulo${numero}.html`;
        } else if (item === 'Teste de perfil comportamental') {
          ancora.href = 'avaliacoes/perfil.html';
        } else {
          ancora.href = 'avaliacoes/diagnostico.html';
        }
        linha.appendChild(ancora);
        listaPendencias.appendChild(linha);
      });
    }
    if (status) {
      if (Progresso.podeEmitirCertificado()) {
        status.textContent = 'Todos os requisitos foram concluídos neste navegador.';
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

  function mostrarChaveDeRecuperacao(identidade) {
    const painel = document.getElementById('painelChaveRecuperacao');
    const baixar = document.getElementById('botaoBaixarChave');
    const apagar = document.getElementById('botaoApagarDados');
    if (painel) painel.hidden = false;
    if (baixar) baixar.hidden = !identidade;
    if (apagar) apagar.hidden = !identidade;
  }

  function baixarChaveDeRecuperacao() {
    const identidade = lerIdentidadeRemota();
    if (!identidade) return;
    const conteudo = `${identidade.recordId}:${identidade.accessKey}\nGuarde esta chave em local seguro. Ela permite acessar e apagar seu progresso sincronizado.`;
    const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chave-de-acesso-progresso-euplus.txt';
    link.click();
    URL.revokeObjectURL(url);
  }

  function criarIdentidadeRemota() {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    return {
      recordId: window.crypto.randomUUID(),
      accessKey: Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(''),
      email: '',
      emailConsent: false
    };
  }

  function inicializarPainelSincronizacao() {
    const moduloAtual = String(document.body.dataset.modulo || '').trim();
    if (!moduloAtual) return;

    const dialog = document.createElement('dialog');
    dialog.className = 'modal-salvamento';
    dialog.setAttribute('aria-labelledby', 'tituloModalSalvamento');
    dialog.setAttribute('aria-modal', 'true');
    dialog.innerHTML = `
      <section class="cartao-modal-salvamento">
        <button id="fecharModalSalvamento" class="fechar-modal-salvamento" type="button" aria-label="Fechar convite">×</button>
        <p class="sobretitulo-modal">EU⁺ Executivo · progresso opcional</p>
        <h2 id="tituloModalSalvamento">Quer salvar seu andamento do curso?</h2>
        <p class="texto-modal-salvamento">O curso continua gratuito e aberto. Você pode seguir sem cadastro, e-mail ou dados pessoais; salvar o progresso é uma escolha sua.</p>
        <p id="statusSincronizacao" class="aviso-sincronizacao" role="status" aria-live="polite" hidden></p>
        <form id="formSincronizacao" class="form-salvamento" novalidate>
          <div id="camposRegistroOpcional" class="campos-registro-opcional" hidden>
            <label for="emailFuturo">E-mail (opcional)</label>
            <input id="emailFuturo" type="email" autocomplete="email" placeholder="Você pode deixar em branco" disabled>
            <label class="consentimento-opcional"><input id="consentimentoEmail" type="checkbox" disabled> Quero incluir meu e-mail no registro. Ele não é necessário para salvar o progresso e não será usado para lembretes ou ofertas.</label>
            <label class="consentimento-opcional"><input id="consentimentoProgresso" type="checkbox" disabled> Autorizo salvar meu progresso para continuar em outro dispositivo.</label>
          </div>
          <button id="botaoSalvarProgresso" type="submit" class="botao-cadastro-modal" aria-describedby="statusSincronizacao">Cadastre-se para salvar seu andamento do curso</button>
        </form>
        <button id="continuarSemCadastro" type="button" class="botao-continuar-sem-cadastro">Continuar sem cadastro</button>
        <div id="painelChaveRecuperacao" class="painel-chave-recuperacao" hidden>
          <hr>
          <p>Já salvou seu progresso em outro dispositivo? Use sua chave para restaurá-lo aqui. Você também pode baixar a chave novamente ou apagar seus dados.</p>
          <button id="botaoBaixarChave" type="button" class="botao botao-secundario" hidden>Baixar minha chave de acesso</button>
          <label for="codigoRecuperacao">Chave de recuperação</label>
          <input id="codigoRecuperacao" type="text" autocomplete="off" placeholder="Identificador:chave" disabled>
          <button id="botaoRestaurarProgresso" type="button" class="botao botao-secundario" disabled>Restaurar meu progresso</button>
          <button id="botaoApagarDados" type="button" class="botao botao-secundario" hidden>Apagar meus dados salvos</button>
        </div>
      </section>`;
    document.body.appendChild(dialog);

    const form = document.getElementById('formSincronizacao');
    const email = document.getElementById('emailFuturo');
    const consentimentoEmail = document.getElementById('consentimentoEmail');
    const consentimentoProgresso = document.getElementById('consentimentoProgresso');
    const botaoSalvar = document.getElementById('botaoSalvarProgresso');
    const camposRegistro = document.getElementById('camposRegistroOpcional');
    const codigo = document.getElementById('codigoRecuperacao');
    const botaoRestaurar = document.getElementById('botaoRestaurarProgresso');
    const painelChave = document.getElementById('painelChaveRecuperacao');
    const identidadeSalva = lerIdentidadeRemota();
    const sincronizacaoAtiva = backendPronto();
    const cabecalho = document.querySelector('.barra-identidade-modulo');
    const atalhoCadastro = document.createElement('button');
    atalhoCadastro.type = 'button';
    atalhoCadastro.className = 'botao-salvamento-modulo';

    function atualizarAtalhoCadastro() {
      atalhoCadastro.textContent = lerIdentidadeRemota() ? 'Gerenciar meu progresso' : 'Salvar meu progresso';
    }
    function obterModulosPerguntados() {
      try {
        const lista = JSON.parse(window.localStorage.getItem(PROMPTED_MODULES_KEY) || '[]');
        return Array.isArray(lista) ? lista.map(String) : [];
      } catch (erro) { return []; }
    }
    function marcarModuloPerguntado() {
      const lista = new Set(obterModulosPerguntados());
      lista.add(moduloAtual);
      try { window.localStorage.setItem(PROMPTED_MODULES_KEY, JSON.stringify(Array.from(lista))); }
      catch (erro) { console.warn('Não foi possível guardar a preferência de exibição do convite.', erro); }
    }
    function abrirModal() {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else if (!dialog.hasAttribute('open')) dialog.setAttribute('open', '');
    }
    function fecharModal() {
      marcarModuloPerguntado();
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }

    atualizarAtalhoCadastro();
    cabecalho?.appendChild(atalhoCadastro);
    atalhoCadastro.addEventListener('click', abrirModal);
    document.getElementById('fecharModalSalvamento').addEventListener('click', fecharModal);
    document.getElementById('continuarSemCadastro').addEventListener('click', fecharModal);
    dialog.addEventListener('cancel', (evento) => { evento.preventDefault(); fecharModal(); });
    dialog.addEventListener('click', (evento) => { if (evento.target === dialog) fecharModal(); });

    camposRegistro.hidden = !sincronizacaoAtiva;
    if (sincronizacaoAtiva) {
      [email, consentimentoEmail, consentimentoProgresso, codigo, botaoRestaurar].forEach((controle) => { controle.disabled = false; });
      mostrarChaveDeRecuperacao(identidadeSalva);
      if (identidadeSalva) {
        consentimentoEmail.checked = identidadeSalva.emailConsent === true;
        email.value = identidadeSalva.email || '';
        email.disabled = !consentimentoEmail.checked;
      }
      consentimentoEmail.addEventListener('change', () => {
        email.disabled = !consentimentoEmail.checked;
        if (!consentimentoEmail.checked) email.value = '';
      });
    } else {
      painelChave.hidden = true;
    }

    form.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      if (!backendPronto()) {
        mostrarEstadoSincronizacao('O domínio já pode abrir o site, mas o DNS não publica o Apps Script. O serviço de cadastro ainda precisa ser publicado com acesso autorizado e testado. Até isso acontecer, o curso segue aberto e nenhum e-mail ou progresso é enviado.', true);
        return;
      }
      if (!consentimentoProgresso.checked) {
        mostrarEstadoSincronizacao('Marque a autorização de salvamento para enviar o progresso. Você pode continuar o curso sem marcar essa opção.', true);
        consentimentoProgresso.focus();
        return;
      }
      if (consentimentoEmail.checked && (!email.value.trim() || !email.validity.valid)) {
        mostrarEstadoSincronizacao('Informe um e-mail válido ou desmarque a opção de incluir seu e-mail.', true);
        email.focus();
        return;
      }
      const identidade = lerIdentidadeRemota() || criarIdentidadeRemota();
      identidade.emailConsent = consentimentoEmail.checked;
      identidade.email = consentimentoEmail.checked ? email.value.trim() : '';
      botaoSalvar.disabled = true;
      mostrarEstadoSincronizacao('Salvando seu progresso…', false);
      try {
        await window.EUPlusBackend.call('saveProgress', {
          courseId: COURSE_ID,
          recordId: identidade.recordId,
          accessKey: identidade.accessKey,
          consent: true,
          emailConsent: identidade.emailConsent,
          email: identidade.email,
          progress: formatarProgressoRemoto(lerEstado())
        });
        window.localStorage.setItem(SYNC_IDENTITY_KEY, JSON.stringify(identidade));
        marcarModuloPerguntado();
        atualizarAtalhoCadastro();
        mostrarChaveDeRecuperacao(identidade);
        mostrarEstadoSincronizacao('Progresso salvo. Baixe e guarde sua chave para restaurá-lo em outro dispositivo.', false);
      } catch (erro) {
        mostrarEstadoSincronizacao(`Não foi possível salvar agora: ${erro.message}`, true);
      } finally { botaoSalvar.disabled = false; }
    });

    document.getElementById('botaoBaixarChave').addEventListener('click', baixarChaveDeRecuperacao);
    botaoRestaurar.addEventListener('click', async () => {
      const partes = codigo.value.trim().split(':');
      if (partes.length !== 2) {
        mostrarEstadoSincronizacao('Confira o código. Ele deve ter o formato identificador:chave.', true);
        codigo.focus();
        return;
      }
      botaoRestaurar.disabled = true;
      try {
        const identidade = { recordId: partes[0], accessKey: partes[1], email: '', emailConsent: false };
        const resultado = await window.EUPlusBackend.call('getProgress', { courseId: COURSE_ID, ...identidade });
        if (!resultado.found) throw new Error('Não encontramos dados salvos para esta chave.');
        window.localStorage.setItem(SYNC_IDENTITY_KEY, JSON.stringify(identidade));
        unirProgressoRemoto(resultado.progress || {});
        atualizarPaginaInicial();
        certificadoElegivel();
        marcarModuloPerguntado();
        atualizarAtalhoCadastro();
        mostrarChaveDeRecuperacao(identidade);
        mostrarEstadoSincronizacao('Progresso restaurado neste navegador. Baixe novamente sua chave e guarde-a em local seguro.', false);
        programarSincronizacao();
      } catch (erro) { mostrarEstadoSincronizacao(`Não foi possível restaurar: ${erro.message}`, true); }
      finally { botaoRestaurar.disabled = false; }
    });

    document.getElementById('botaoApagarDados').addEventListener('click', async () => {
      const identidade = lerIdentidadeRemota();
      if (!identidade || !window.confirm('Apagar o progresso salvo e os certificados associados a este registro? A exclusão não pode ser desfeita.')) return;
      const botaoApagar = document.getElementById('botaoApagarDados');
      botaoApagar.disabled = true;
      try {
        await window.EUPlusBackend.call('deleteMyData', { courseId: COURSE_ID, ...identidade });
        window.localStorage.removeItem(SYNC_IDENTITY_KEY);
        window.localStorage.removeItem(STORAGE_KEY);
        consentimentoEmail.checked = false;
        consentimentoProgresso.checked = false;
        email.value = '';
        email.disabled = true;
        atualizarAtalhoCadastro();
        mostrarChaveDeRecuperacao(null);
        atualizarPaginaInicial();
        certificadoElegivel();
        mostrarEstadoSincronizacao('Seus dados sincronizados, certificados associados e progresso local foram apagados.', false);
      } catch (erro) { mostrarEstadoSincronizacao(`Não foi possível apagar os dados: ${erro.message}`, true); }
      finally { botaoApagar.disabled = false; }
    });

    if (identidadeSalva) restaurarProgressoAoAbrir();
    if (!identidadeSalva && !obterModulosPerguntados().includes(moduloAtual)) abrirModal();
  }

  async function restaurarProgressoAoAbrir() {
    if (!backendPronto()) return;
    const identidade = lerIdentidadeRemota();
    if (!identidade) return;
    try {
      const resultado = await window.EUPlusBackend.call('getProgress', { courseId: COURSE_ID, ...identidade });
      if (resultado.found) {
        unirProgressoRemoto(resultado.progress || {});
        atualizarPaginaInicial();
        certificadoElegivel();
        programarSincronizacao();
      }
    } catch (erro) {
      console.warn('A sincronização de progresso não foi concluída.', erro);
    }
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
    inicializarPainelSincronizacao();
  });
})();
