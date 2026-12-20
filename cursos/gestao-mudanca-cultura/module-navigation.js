(() => {
  const form = document.querySelector('form.module-quiz');
  const next = document.querySelector('[data-next-step]');
  if (!form || !next) return;
  const sequence = form.dataset.sequence || '9';
  const moduleNumber = form.dataset.module;
  const key = `euplus:executivo:draft:curso${sequence}:modulo${moduleNumber}:concluido`;
  next.addEventListener('click', (event) => {
    let completed = false;
    try { completed = sessionStorage.getItem(key) === 'true'; } catch (_) { /* sessão indisponível */ }
    if (completed) return;
    const message = `O quiz e/ou estudo de caso do Módulo ${moduleNumber} está pendente. Você pode avançar sem concluí-lo; a pendência será exigida apenas para elegibilidade ao certificado. Deseja continuar para o próximo passo?`;
    if (!window.confirm(message)) event.preventDefault();
  });
})();
