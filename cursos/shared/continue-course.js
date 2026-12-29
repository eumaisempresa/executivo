(() => {
  const link = document.querySelector("[data-continue-course]");
  const status = document.getElementById("continue-course-status");
  if (!link) return;

  const sequence = document.body.dataset.courseSequence || "8";
  const prefix = `euplus:executivo:draft:curso${sequence}:`;
  const steps = [
    ["autoavaliacao:initial:concluida", "avaliacoes/autoavaliacao.html#autoavaliacao-inicial", "Continuar: autoavaliação inicial →"],
    ["modulo1:visitado", "modulos/modulo1.html", "Continuar: módulo 1 →", "modulo1:concluido"],
    ["modulo2:visitado", "modulos/modulo2.html", "Continuar: módulo 2 →", "modulo2:concluido"],
    ["modulo3:visitado", "modulos/modulo3.html", "Continuar: módulo 3 →", "modulo3:concluido"],
    ["modulo4:visitado", "modulos/modulo4.html", "Continuar: módulo 4 →", "modulo4:concluido"],
    ["modulo5:visitado", "modulos/modulo5.html", "Continuar: módulo 5 →", "modulo5:concluido"],
    ["modulo6:visitado", "modulos/modulo6.html", "Continuar: módulo 6 →", "modulo6:concluido"],
    ["modulo7:visitado", "modulos/modulo7.html", "Continuar: módulo 7 →", "modulo7:concluido"],
    ["autoavaliacao:final:concluida", "avaliacoes/autoavaliacao.html#autoavaliacao-final", "Continuar: autoavaliação final →"],
    ["book:concluido", "materiais/book.html", "Continuar: Book de aplicação →"],
    ["miniProva:concluida", "avaliacoes/mini-prova.html", "Continuar: mini-prova aplicada →"],
  ];

  const get = (key) => {
    try { return sessionStorage.getItem(key); } catch (_) { return null; }
  };
  const isDone = ([key, , , legacyKey]) => get(`${prefix}${key}`) === "true" || (legacyKey && get(`${prefix}${legacyKey}`) === "true");
  const next = steps.find((step) => !isDone(step));
  if (next) {
    if (next[0] === "miniProva:concluida") {
      const pendingCase = Array.from({ length: 7 }, (_, index) => index + 1)
        .find((number) => get(`modulo${number}:atividadeConcluida`) !== "true" && get(`modulo${number}:concluido`) !== "true");
      if (pendingCase) {
        link.href = `modulos/modulo${pendingCase}.html`;
        link.textContent = `Revisar módulo ${pendingCase} · caso pendente →`;
        if (status) status.textContent = "Registre a resposta do caso antes da mini-prova. Quiz pendente não bloqueia o percurso; o certificado não está disponível nesta preparação.";
        return;
      }
    }
    link.href = next[1];
    link.textContent = next[2];
    return;
  }

  const pendingModule = Array.from({ length: 7 }, (_, index) => index + 1)
    .find((number) => get(`${prefix}modulo${number}:concluido`) !== "true");
  if (pendingModule) {
    link.href = `modulos/modulo${pendingModule}.html`;
    link.textContent = `Revisar módulo ${pendingModule} · caso pendente →`;
    if (status) status.textContent = "O percurso foi visitado. Quiz pendente não bloqueia o percurso; o certificado não está disponível nesta preparação; revise o caso quando necessário.";
    return;
  }

  link.hidden = true;
  if (status) status.textContent = "Todas as atividades e avaliações estão registradas nesta sessão. Este curso não emite certificado individual.";
})();
