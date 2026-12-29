(() => {
  const form = document.querySelector("form.module-quiz");
  const currentModule = Number(form?.dataset.module || 0);
  const sequence = document.body.dataset.courseSequence || form?.dataset.sequence || "8";
  const prefix = `euplus:executivo:draft:curso${sequence}:`;
  const get = (key) => {
    try { return sessionStorage.getItem(`${prefix}${key}`); } catch (_) { return null; }
  };

  document.addEventListener("click", (event) => {
    const clicked = event.target instanceof Element ? event.target : event.target?.parentElement;
    const link = clicked?.closest("a[href]");
    if (!link) return;

    let url;
    try { url = new URL(link.href, document.baseURI); } catch (_) { return; }
    const moduleMatch = url.pathname.match(/\/modulo(\d+)\.html$/i);
    let targetModule = moduleMatch ? Number(moduleMatch[1]) : null;
    if (!targetModule && /\/autoavaliacao\.html$/i.test(url.pathname)) {
      if (url.hash.toLowerCase().includes("final") || currentModule === 7) targetModule = 8;
    }
    if (!targetModule || targetModule <= currentModule) return;

    const pending = Array.from({ length: Math.max(0, targetModule - 1) }, (_, index) => index + 1)
      .filter((number) => get(`modulo${number}:quizAprovado`) !== "true");
    if (!pending.length) return;

    const message = `Quiz pendente nos módulos ${pending.join(", ")}. Você pode avançar sem concluí-los; a pendência não bloqueia o percurso; o certificado não está disponível nesta preparação. Deseja continuar?`;
    if (!window.confirm(message)) event.preventDefault();
  });
})();
