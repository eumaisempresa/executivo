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
  const safeSet = (key, value) => { try { sessionStorage.setItem(key, value); } catch (_) { /* sessão indisponível */ } };
  const safeRemove = (key) => { try { sessionStorage.removeItem(key); } catch (_) { /* sessão indisponível */ } };

  document.querySelectorAll("form.mini-exam").forEach((form) => {
    const sequence = form.dataset.sequence || document.body.dataset.courseSequence || "7";
    const key = `euplus:executivo:draft:curso${sequence}:miniProva:concluida`;
    const questions = [...form.querySelectorAll(".quiz-question")];
    const afterPass = form.closest(".quiz-panel")?.querySelector("[data-after-pass]");
    const hideAfterPass = () => { if (afterPass) afterPass.hidden = true; };
    arrangeBalanced(questions);

    form.addEventListener("input", () => { safeRemove(key); hideAfterPass(); });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let score = 0;
      let unanswered = false;
      questions.forEach((question) => {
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
      if (unanswered) {
        result.textContent = `Responda às ${questions.length} questões.`;
        safeRemove(key);
        hideAfterPass();
        return;
      }
      const application = form.querySelector("#aplicacao")?.value.trim() || "";
      const justification = form.querySelector("#justificativa")?.value.trim() || "";
      const threshold = Number(form.closest(".quiz-panel")?.dataset.quizThreshold || 4);
      const scoreOkay = score >= threshold;
      const applicationOkay = application.length >= 150;
      const justificationOkay = justification.length >= 80;
      if (scoreOkay && applicationOkay && justificationOkay) {
        safeSet(key, "true");
        result.textContent = `Aprovado: ${score}/${questions.length}. Evidência prática (${application.length} caracteres) e justificativa (${justification.length}) válidas nesta sessão.`;
        if (afterPass) afterPass.hidden = false;
        return;
      }
      safeRemove(key);
      hideAfterPass();
      const reasons = [];
      if (!scoreOkay) reasons.push(`acertos ${score}/${questions.length}; mínimo ${threshold}/${questions.length}`);
      if (!applicationOkay) reasons.push(`aplicação escrita com ${application.length}/150 caracteres`);
      if (!justificationOkay) reasons.push(`justificativa com ${justification.length}/80 caracteres`);
      result.textContent = `Ainda não aprovado: ${reasons.join("; ")}.`;
    });
  });

  const SHARE_URL = "https://formacaoexecutiva.eumaisempresa.com.br/";
  const SHARE_TITLE = "EU+ Executivo — trilhas de formação";
  const SHARE_TEXT = "Conheça as trilhas de formação EU+ e compartilhe para que outras pessoas também recebam.";
  document.querySelectorAll("[data-share-track]").forEach((button) => {
    button.addEventListener("click", async () => {
      const status = button.closest(".contribution-panel")?.querySelector("[data-share-status]");
      const payload = { title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL };
      try {
        if (typeof navigator.share === "function") await navigator.share(payload);
        else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(`${SHARE_TEXT} ${SHARE_URL}`);
          if (status) { status.hidden = false; status.textContent = "Link da trilha copiado para compartilhar."; }
        } else if (status) {
          status.hidden = false;
          status.textContent = `Compartilhe este endereço: ${SHARE_URL}`;
        }
      } catch (error) {
        if (error?.name !== "AbortError" && status) {
          status.hidden = false;
          status.textContent = `Compartilhe este endereço: ${SHARE_URL}`;
        }
      }
    });
  });
})();
