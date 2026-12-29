(() => {
  const link = document.querySelector("[data-continue-course]");
  const status = document.getElementById("continue-course-status");
  if (!link) return;

  const sequence = document.body.dataset.courseSequence || "8";
  const prefix = `euplus:executivo:draft:curso${sequence}:`;
  const steps = [
    ["autoavaliacao:initial:concluida", "avaliacoes/autoavaliacao.html#autoavaliacao-inicial", "Continuar: autoavaliação inicial →"],
    ["modulo1:concluido", "modulos/modulo1.html", "Continuar: módulo 1 →"],
    ["modulo2:concluido", "modulos/modulo2.html", "Continuar: módulo 2 →"],
    ["modulo3:concluido", "modulos/modulo3.html", "Continuar: módulo 3 →"],
    ["modulo4:concluido", "modulos/modulo4.html", "Continuar: módulo 4 →"],
    ["modulo5:concluido", "modulos/modulo5.html", "Continuar: módulo 5 →"],
    ["modulo6:concluido", "modulos/modulo6.html", "Continuar: módulo 6 →"],
    ["modulo7:concluido", "modulos/modulo7.html", "Continuar: módulo 7 →"],
    ["autoavaliacao:final:concluida", "avaliacoes/autoavaliacao.html#autoavaliacao-final", "Continuar: autoavaliação final →"],
    ["book:concluido", "materiais/book.html", "Continuar: Book de aplicação →"],
    ["miniProva:concluida", "avaliacoes/mini-prova.html", "Continuar: mini-prova aplicada →"],
  ];

  const get = (key) => {
    try { return sessionStorage.getItem(key); } catch (_) { return null; }
  };
  const next = steps.find(([key]) => get(`${prefix}${key}`) !== "true");
  if (next) {
    link.href = next[1];
    link.textContent = next[2];
    return;
  }

  link.hidden = true;
  if (status) status.textContent = "Curso concluído nesta sessão. Sem cadastro e consentimento de salvamento, o andamento fica neste navegador; com ambos, pode ser sincronizado na conta.";
})();
