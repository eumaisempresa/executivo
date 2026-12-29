(() => {
  const shuffle = (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const arrangeBalanced = (questions) => {
    const optionCount = questions[0]?.querySelectorAll(".quiz-option").length || 4;
    const offset = Math.floor(Math.random() * optionCount);
    questions.forEach((question, index) => {
      const container = question.querySelector(".quiz-options");
      const options = [...container.querySelectorAll(".quiz-option")];
      const correct = options.find((label) => label.querySelector('input[data-correct="true"]'));
      if (!correct || options.length < 2) {
        shuffle(options).forEach((label) => container.appendChild(label));
        return;
      }
      const target = (index + offset) % options.length;
      const ordered = shuffle(options.filter((label) => label !== correct));
      ordered.splice(target, 0, correct);
      ordered.forEach((label) => container.appendChild(label));
    });
  };
  const sessionSet = (key, value) => {
    try { sessionStorage.setItem(key, value); } catch (_) { /* sessão indisponível */ }
  };
  const sessionGet = (key) => {
    try { return sessionStorage.getItem(key); } catch (_) { return null; }
  };
  const sessionRemove = (key) => {
    try { sessionStorage.removeItem(key); } catch (_) { /* sessão indisponível */ }
  };

  document.querySelectorAll("form.module-quiz").forEach((form) => {
    const sequence = form.dataset.sequence;
    const moduleNumber = form.dataset.module;
    const storageKey = `euplus:executivo:draft:curso${sequence}:modulo${moduleNumber}`;
    sessionSet(`${storageKey}:visitado`, "true");
    const caseAnswer = document.querySelector("[data-case-answer]");
    const caseKey = `${storageKey}:respostaCaso`;
    if (caseAnswer) {
      caseAnswer.value = sessionGet(caseKey) || "";
      caseAnswer.addEventListener("input", () => {
        sessionSet(caseKey, caseAnswer.value);
        sessionRemove(`${storageKey}:concluido`);
        sessionRemove(`${storageKey}:atividadeConcluida`);
      });
    }

    const questionSets = [...form.querySelectorAll(".quiz-question")];
    arrangeBalanced(questionSets);

    form.addEventListener("change", (event) => {
      if (!event.target.matches('input[type="radio"]')) return;
      const hadPassed = sessionGet(`${storageKey}:quizAprovado`) === "true";
      sessionRemove(`${storageKey}:quizAprovado`);
      if (hadPassed) {
        const result = form.querySelector(".quiz-result");
        if (result) result.textContent = "Respostas alteradas. Corrija novamente para atualizar a aprovação do quiz.";
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let score = 0;
      let unanswered = false;
      questionSets.forEach((question) => {
        const selected = question.querySelector('input[type="radio"]:checked');
        const feedback = question.querySelector(".question-feedback");
        const correctInput = question.querySelector('input[data-correct="true"]');
        const correctText = correctInput?.closest("label")?.querySelector(".option-copy")?.textContent || "";
        const explanation = question.dataset.explanation || "";
        if (!selected) {
          unanswered = true;
          feedback.textContent = "Selecione uma alternativa.";
          return;
        }
        if (selected.dataset.correct === "true") {
          score += 1;
          feedback.textContent = `Correto. ${explanation}`;
        } else {
          feedback.textContent = `A resposta correta é “${correctText}”. ${explanation}`;
        }
      });
      const result = form.querySelector(".quiz-result");
      const caseMinimum = Number(caseAnswer?.dataset.minimumLength || caseAnswer?.getAttribute("minlength") || 1);
      const caseLength = caseAnswer ? caseAnswer.value.trim().length : 0;
      const answeredCase = Boolean(caseAnswer && caseLength >= caseMinimum);
      if (unanswered) {
        result.textContent = `Responda às ${questionSets.length} questões para conferir o resultado.`;
        sessionRemove(`${storageKey}:quizAprovado`);
        if (answeredCase) {
          sessionSet(`${storageKey}:atividadeConcluida`, "true");
          sessionSet(`${storageKey}:concluido`, "true");
        } else {
          sessionRemove(`${storageKey}:atividadeConcluida`);
          sessionRemove(`${storageKey}:concluido`);
        }
        return;
      }
      const threshold = Number(form.closest(".quiz-panel")?.dataset.quizThreshold || 4);
      const passedQuiz = score >= threshold;
      if (passedQuiz) sessionSet(`${storageKey}:quizAprovado`, "true");
      else sessionRemove(`${storageKey}:quizAprovado`);
      if (answeredCase) {
        sessionSet(`${storageKey}:atividadeConcluida`, "true");
        sessionSet(`${storageKey}:concluido`, "true");
      } else {
        sessionRemove(`${storageKey}:atividadeConcluida`);
        sessionRemove(`${storageKey}:concluido`);
      }
      if (passedQuiz && answeredCase) {
        result.textContent = `Aprovado no quiz: ${score}/${questionSets.length}. Quiz e estudo de caso registrados nesta sessão. Você pode avançar; quizzes pendentes não bloqueiam o percurso; o certificado não está disponível nesta preparação.`;
      } else {
        const quizText = passedQuiz ? `Quiz: ${score}/${questionSets.length}, aprovado.` : `Quiz: ${score}/${questionSets.length}; mínimo ${threshold}/${questionSets.length}.`;
        const caseText = answeredCase ? "" : caseAnswer ? ` Registre pelo menos ${caseMinimum} caracteres no estudo de caso para concluir a atividade.` : " Registre sua resposta ao caso para concluir a atividade.";
        result.textContent = `${quizText}${caseText} Você pode avançar sem aprovação; quiz pendente não bloqueia o percurso; o certificado não está disponível nesta preparação.`;
      }
    });
  });
})();
