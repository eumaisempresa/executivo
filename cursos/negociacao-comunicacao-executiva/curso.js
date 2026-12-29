(() => {
  'use strict';

  const STORE_KEY = 'euexec_negociacao_v1';
  const DATA = window.EUExecCourseData;
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function readState() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || {}; }
    catch (_) { return {}; }
  }

  function writeState(state) {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (_) { /* Progress remains usable for the current page if storage is unavailable. */ }
  }

  function updateState(mutator) {
    const state = readState();
    mutator(state);
    writeState(state);
    return state;
  }

  function numberValue(value) {
    let normalized = String(value || '').trim().replace(/[\sR$%]/g, '');
    if (!normalized) return NaN;
    if (normalized.includes(',')) normalized = normalized.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(normalized)) normalized = normalized.replace(/\./g, '');
    return Number(normalized);
  }

  function randomPermutation(length) {
    const order = Array.from({ length }, (_, index) => index);
    for (let i = order.length - 1; i > 0; i -= 1) {
      let j;
      if (window.crypto && window.crypto.getRandomValues) {
        const values = new Uint32Array(1);
        window.crypto.getRandomValues(values);
        j = values[0] % (i + 1);
      } else {
        j = Math.floor(Math.random() * (i + 1));
      }
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  function getOrder(state, key, length) {
    state.optionOrders = state.optionOrders || {};
    const saved = state.optionOrders[key];
    if (Array.isArray(saved) && saved.length === length && new Set(saved).size === length) return saved;
    const order = randomPermutation(length);
    state.optionOrders[key] = order;
    writeState(state);
    return order;
  }

  function renderModule(number) {
    if (!DATA || !Array.isArray(DATA.modules)) return;
    const module = DATA.modules.find((item) => item.n === number);
    if (!module) return;
    const state = readState();
    const saved = state['m' + number] || {};
    saved.visited = true;
    state['m' + number] = saved;
    writeState(state);
    bindPendingQuizWarnings(number);
    const quizRoot = $('#quiz');
    const caseRoot = $('#caseFields');
    if (!quizRoot || !caseRoot) return;

    const order = getOrder(state, 'module-' + number, 4);
    quizRoot.innerHTML = module.quiz.map((question, index) => {
      const choices = order.map((choiceIndex, displayedIndex) => `<label class="choice"><input type="radio" name="question-${index}" value="${displayedIndex}" ${Number(saved.quizAnswers && saved.quizAnswers[index]) === displayedIndex ? 'checked' : ''}><span>${escapeHtml(question.options[choiceIndex])}</span></label>`).join('');
      return `<fieldset class="question"><legend>${index + 1}. ${escapeHtml(question.prompt)}</legend>${choices}<p class="feedback" id="feedback-${index}" aria-live="polite"></p></fieldset>`;
    }).join('');

    caseRoot.innerHTML = module.case.fields.map((field, index) => {
      const value = saved.caseAnswers && saved.caseAnswers[index] !== undefined ? saved.caseAnswers[index] : '';
      return `<div class="answer-field"><label for="case-${index}">${escapeHtml(field.label)}</label><input id="case-${index}" type="text" inputmode="decimal" autocomplete="off" value="${escapeHtml(value)}" aria-describedby="case-help-${index}"><small id="case-help-${index}">Digite apenas o resultado; mantenha a fórmula e as etapas no seu rascunho.</small><span class="answer-result" id="case-result-${index}" aria-live="polite"></span></div>`;
    }).join('');

    if (saved.checkedQuiz === true) showQuizFeedback(module, order, saved.quizAnswers || {}, saved.quizScore || 0);
    if (saved.caseChecked === true) {
      const solution = $('#solution');
      if (solution) solution.hidden = false;
      showCaseFeedback(module, saved.caseAnswers || {});
    }
    syncModuleCompletion(number, module);

    quizRoot.addEventListener('change', (event) => {
      if (!event.target.matches('input[type="radio"]')) return;
      const answers = {};
      module.quiz.forEach((_, index) => {
        const selected = $(`input[name="question-${index}"]:checked`, quizRoot);
        if (selected) answers[index] = Number(selected.value);
        const feedback = $('#feedback-' + index);
        if (feedback) feedback.textContent = '';
      });
      updateState((current) => {
        const row = current['m' + number] || {};
        row.quizAnswers = answers;
        row.quizPassed = false;
        row.checkedQuiz = false;
        current['m' + number] = row;
      });
      $('#quizStatus').textContent = 'Respostas alteradas. Corrija novamente para registrar o resultado.';
      syncModuleCompletion(number, module);
    });

    caseRoot.addEventListener('input', () => {
      const answers = module.case.fields.map((_, index) => $('#case-' + index).value.trim());
      updateState((current) => {
        const row = current['m' + number] || {};
        row.caseAnswers = answers;
        row.casePassed = false;
        row.caseChecked = false;
        delete row.done;
        current['m' + number] = row;
      });
      const solution = $('#solution');
      if (solution) solution.hidden = true;
      module.case.fields.forEach((_, index) => {
        const result = $('#case-result-' + index);
        if (result) result.textContent = '';
      });
      $('#caseStatus').textContent = 'Cálculos alterados. Confira novamente para atualizar o resultado.';
      syncModuleCompletion(number, module);
    });

    $('#gradeQuiz').addEventListener('click', () => {
      const answers = {};
      module.quiz.forEach((_, index) => {
        const selected = $(`input[name="question-${index}"]:checked`, quizRoot);
        if (selected) answers[index] = Number(selected.value);
      });
      if (Object.keys(answers).length < module.quiz.length) {
        updateState((current) => {
          const row = current['m' + number] || {};
          row.quizAnswers = answers;
          row.checkedQuiz = false;
          current['m' + number] = row;
        });
        $('#quizStatus').textContent = `Responda às cinco questões para corrigir o quiz. Respondidas: ${Object.keys(answers).length} de 5.`;
        return;
      }
      const score = module.quiz.reduce((sum, question, index) => sum + (order[answers[index]] === question.correctIndex ? 1 : 0), 0);
      const passed = score >= 4;
      updateState((current) => {
        const row = current['m' + number] || {};
        row.quizAnswers = answers;
        row.quizScore = score;
        row.quizPassed = passed;
        row.checkedQuiz = true;
        current['m' + number] = row;
      });
      showQuizFeedback(module, order, answers, score);
      syncModuleCompletion(number, module);
    });

    $('#checkCase').addEventListener('click', () => {
      const answers = module.case.fields.map((_, index) => $('#case-' + index).value.trim());
      const incompleteIndex = answers.findIndex((value) => !value);
      if (incompleteIndex >= 0) {
        $('#caseStatus').textContent = `Preencha todos os resultados. O primeiro campo vazio é o item ${incompleteIndex + 1}.`;
        $('#case-' + incompleteIndex).focus();
        return;
      }
      const allCorrect = module.case.fields.every((field, index) => {
        const value = numberValue(answers[index]);
        return Number.isFinite(value) && Math.abs(value - field.value) <= field.tolerance;
      });
      updateState((current) => {
        const row = current['m' + number] || {};
        row.caseAnswers = answers;
        row.caseChecked = true;
        row.casePassed = allCorrect;
        current['m' + number] = row;
      });
      const solution = $('#solution');
      if (solution) solution.hidden = false;
      showCaseFeedback(module, answers);
      $('#caseStatus').textContent = allCorrect
        ? 'Todos os resultados conferem. A resolução comentada está disponível abaixo.'
        : 'Revise os itens marcados e refaça os cálculos. A resolução comentada está disponível abaixo.';
      syncModuleCompletion(number, module);
    });

    $('#completeModule').addEventListener('click', () => {
      const current = readState();
      const row = current['m' + number] || {};
      if (row.casePassed !== true) return;
      row.done = true;
      current['m' + number] = row;
      writeState(current);
      $('#moduleStatus').textContent = 'Módulo concluído nesta sessão.';
      $('#completeModule').textContent = 'Módulo concluído';
      $('#completeModule').disabled = true;
    });
  }

  function showQuizFeedback(module, order, answers, score) {
    module.quiz.forEach((question, index) => {
      const feedback = $('#feedback-' + index);
      if (!feedback) return;
      if (answers[index] === undefined) {
        feedback.textContent = '';
        return;
      }
      const correct = order[answers[index]] === question.correctIndex;
      feedback.textContent = `${correct ? 'Correto. ' : 'Revise. '}${question.feedback}`;
      feedback.className = 'feedback ' + (correct ? 'feedback-correct' : 'feedback-review');
    });
    const passed = score >= 4;
    $('#quizStatus').textContent = `Resultado: ${score}/5. ${passed ? 'Aprovado (mínimo 4/5).' : 'Pendente para elegibilidade ao certificado; mínimo 4/5.'} Você pode avançar para o próximo módulo; a pendência afeta apenas a elegibilidade ao certificado.`;
  }

  function showCaseFeedback(module, answers) {
    let allCorrect = true;
    module.case.fields.forEach((field, index) => {
      const result = $('#case-result-' + index);
      if (!result) return;
      const value = numberValue(answers[index]);
      const correct = Number.isFinite(value) && Math.abs(value - field.value) <= field.tolerance;
      if (!correct) allCorrect = false;
      result.textContent = correct ? 'Resultado correto.' : `Revise este resultado. Valor de referência: ${field.value}.`;
      result.className = 'answer-result ' + (correct ? 'feedback-correct' : 'feedback-review');
    });
    $('#caseStatus').textContent = allCorrect
      ? 'Todos os resultados conferem. A resolução comentada está disponível abaixo.'
      : 'Há resultados para revisar. Confira a resolução comentada e tente novamente.';
  }

  function syncModuleCompletion(number, module) {
    const state = readState();
    const row = state['m' + number] || {};
    const complete = row.casePassed === true;
    const status = $('#moduleStatus');
    const button = $('#completeModule');
    if (button) {
      button.disabled = !complete || row.done === true;
      button.textContent = row.done === true ? 'Módulo concluído' : 'Registrar módulo concluído';
    }
    if (status) {
      status.textContent = row.done === true
        ? 'Módulo concluído nesta sessão.'
        : complete
          ? 'Caso resolvido. Registre a conclusão do módulo; o quiz pendente não bloqueia o avanço e afeta apenas a elegibilidade ao certificado.'
          : 'Resolva o estudo de caso e registre a conclusão do módulo. Quiz pendente não bloqueia o avanço e afeta apenas a elegibilidade ao certificado.';
    }
  }

  function bindPendingQuizWarnings(currentModule) {
    if (!document.body) return;
    document.body.dataset.currentCourseModule = String(currentModule);
    if (document.body.dataset.pendingQuizWarningBound === 'true') return;
    document.body.dataset.pendingQuizWarningBound = 'true';
    document.addEventListener('click', (event) => {
      const clicked = event.target && event.target.closest ? event.target : event.target && event.target.parentElement;
      const link = clicked && clicked.closest ? clicked.closest('a[href]') : null;
      if (!link) return;
      let url;
      try { url = new URL(link.href, window.location.href); } catch (_) { return; }
      const moduleMatch = url.pathname.match(/modulo(\d+)\.html$/i);
      let targetModule = moduleMatch ? Number(moduleMatch[1]) : null;
      const current = Number(document.body.dataset.currentCourseModule || 0);
      if (!targetModule && /autoavaliacao\.html$/i.test(url.pathname)) {
        if (url.hash.toLowerCase() === '#final' || current === DATA.modules.length) targetModule = DATA.modules.length + 1;
      }
      if (!targetModule || targetModule <= current) return;
      const state = readState();
      const pending = DATA.modules
        .filter((item) => item.n < targetModule && !(state['m' + item.n] && state['m' + item.n].quizPassed === true))
        .map((item) => item.n);
      if (!pending.length) return;
      const message = `Quiz pendente nos módulos ${pending.join(', ')}. Você pode avançar sem concluí-los; a pendência afeta apenas a elegibilidade ao certificado. Deseja continuar?`;
      if (!window.confirm(message)) event.preventDefault();
    });
  }

  function initIndex() {
    if (!DATA || !Array.isArray(DATA.modules)) return;
    const state = readState();
    const modules = DATA.modules;
    const list = $('#moduleList');
    if (!list) return;
    bindPendingQuizWarnings(0);
    list.innerHTML = modules.map((module) => {
      const row = state['m' + module.n] || {};
      const status = row.done === true ? 'Concluído nesta sessão' : row.quizPassed === true ? 'Quiz aprovado · caso/módulo pendente' : row.checkedQuiz === true ? `Visitado · quiz ${row.quizScore}/5 pendente` : row.visited === true ? 'Visitado · quiz pendente' : 'Não iniciado';
      return `<li class="module-row"><a href="modulos/modulo${module.n}.html"><span class="module-number">${module.n}</span><span><strong>${escapeHtml(module.title)}</strong><small>${status}</small></span></a></li>`;
    }).join('');

    const bookDone = Boolean(state.book && state.book.complete === true);
    const examDone = Boolean(state.miniProva && state.miniProva.passed === true);
    const startDone = Boolean(state.autoavaliacaoInicial && state.autoavaliacaoInicial.complete === true);
    const endDone = Boolean(state.autoavaliacaoFinal && state.autoavaliacaoFinal.complete === true);
    const moduleCount = modules.filter((module) => state['m' + module.n] && state['m' + module.n].done === true).length;
    const wasVisited = (module) => {
      const row = state['m' + module.n] || {};
      return row.visited === true || row.done === true || row.checkedQuiz === true || row.caseChecked === true;
    };
    const firstUnvisitedModule = modules.find((module) => !wasVisited(module));
    const firstPendingModule = modules.find((module) => !(state['m' + module.n] && state['m' + module.n].done === true));
    const doneCount = moduleCount + Number(startDone) + Number(endDone) + Number(bookDone) + Number(examDone);
    const total = modules.length + 4;
    const bar = $('#progressBar');
    if (bar) bar.style.width = Math.round((doneCount / total) * 100) + '%';
    const progressText = $('#progressText');
    if (progressText) progressText.textContent = `${doneCount} de ${total} etapas concluídas nesta sessão`;

    const next = $('#continue');
    if (next) {
      const firstPendingModule = modules.find((module) => !(state['m' + module.n] && state['m' + module.n].done === true));
      if (!startDone) {
        next.href = 'autoavaliacao.html';
        next.textContent = 'Começar: autoavaliação inicial →';
      } else if (firstUnvisitedModule) {
        next.href = `modulos/modulo${firstUnvisitedModule.n}.html`;
        next.textContent = `Continuar: Módulo ${firstUnvisitedModule.n} →`;
      } else if (!endDone) {
        next.href = 'autoavaliacao.html#final';
        next.textContent = 'Continuar: autoavaliação final →';
      } else if (!bookDone) {
        next.href = 'book.html';
        next.textContent = 'Continuar: Book de aplicação →';
      } else if (firstPendingModule) {
        next.href = `modulos/modulo${firstPendingModule.n}.html`;
        next.textContent = `Revisar Módulo ${firstPendingModule.n} · pendência para elegibilidade →`;
      } else if (!examDone) {
        next.href = 'mini-prova.html';
        next.textContent = 'Continuar: mini-prova →';
      } else {
        next.href = 'book.html';
        next.textContent = 'Revisar Book →';
      }
    }

    const status = $('#courseStatus');
    if (status) {
      status.textContent = examDone
        ? 'Todas as atividades do Curso 7 foram concluídas nesta sessão. Este curso não emite certificado individual.'
        : 'Sem cadastro e consentimento de salvamento, o andamento fica nesta sessão do navegador; com ambos, pode ser sincronizado na conta. A conclusão do curso não emite certificado individual.';
    }
    const bookStatus = $('#bookStatusIndex');
    if (bookStatus) bookStatus.textContent = bookDone ? 'Concluído nesta sessão' : 'Pendente';
    const examStatus = $('#examStatusIndex');
    if (examStatus) examStatus.textContent = examDone ? `Aprovada nesta sessão · ${state.miniProva.score}/10` : 'Pendente · mínimo de 70%';
    const startStatus = $('#startStatus');
    if (startStatus) startStatus.textContent = startDone ? 'Concluída nesta sessão' : 'Pendente';
    const endStatus = $('#endStatus');
    if (endStatus) endStatus.textContent = endDone ? 'Concluída nesta sessão' : 'Pendente após os sete módulos';
  }

  window.EUExecCourse = Object.freeze({ readState, writeState, updateState, renderModule, initIndex, numberValue, randomPermutation, getOrder });
})();
