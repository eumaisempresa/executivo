(() => {
  const link = document.querySelector("[data-continue-course]");
  const status = document.getElementById("continue-course-status");
  if (!link) return;

  const prefix = "euplus:executivo:draft:curso10:";
  const get = (key) => {
    try { return sessionStorage.getItem(`${prefix}${key}`); } catch (_) { return null; }
  };
  const go = (href, label, message) => {
    link.href = href;
    link.textContent = label;
    if (status) status.textContent = message;
  };

  for (let module = 1; module <= 7; module += 1) {
    const visitado = get(`modulo${module}:visitado`) === "true";
    const casoConcluido = get(`modulo${module}:concluido`) === "true";
    const quizAprovado = get(`modulo${module}:quizAprovado`) === "true";
    if (!visitado) {
      go(`modulos/modulo${module}.html`, `Continuar: começar Módulo ${module} →`, `Próxima etapa: Módulo ${module}.`);
      return;
    }
    if (!casoConcluido) {
      go(`modulos/modulo${module}.html`, `Continuar: concluir caso do Módulo ${module} →`, `Próxima etapa pendente: registre a resposta escrita do Módulo ${module}.`);
      return;
    }
    if (!quizAprovado) {
      go(`modulos/modulo${module}.html`, `Continuar: revisar quiz do Módulo ${module} →`, `Próxima etapa pendente: aprove o quiz do Módulo ${module}. É possível avançar pelos links mesmo com quizzes pendentes.`);
      return;
    }
  }

  if (get("book:concluido") !== "true") {
    go("materiais/book.html", "Continuar: completar o Book de aplicação →", "Próxima etapa pendente: complete as sete respostas do Book.");
    return;
  }
  if (get("miniProva:concluida") !== "true") {
    go("avaliacoes/mini-prova.html", "Continuar: concluir a mini-prova →", "Próxima etapa pendente: obtenha pelo menos 7/10 e registre as evidências escritas.");
    return;
  }

  link.hidden = true;
  if (status) status.textContent = "Todas as atividades e avaliações estão registradas nesta sessão. O progresso permanece local.";
})();
