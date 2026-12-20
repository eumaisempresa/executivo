(() => {
  const sequence = document.body.dataset.courseSequence || "7";
  const prefix = `euplus:executivo:draft:curso${sequence}:autoavaliacao`;
  const get = (key) => { try { return sessionStorage.getItem(key); } catch (_) { return null; } };
  const set = (key, value) => { try { sessionStorage.setItem(key, value); } catch (_) { /* sessão indisponível */ } };
  const remove = (key) => { try { sessionStorage.removeItem(key); } catch (_) { /* sessão indisponível */ } };

  ["initial", "final"].forEach((kind) => {
    const fields = [...document.querySelectorAll(`[data-rating="${kind}"]`)];
    const result = document.querySelector(`[data-rating-result="${kind}"]`);
    fields.forEach((field) => {
      const key = `${prefix}:${kind}:item${field.dataset.item}`;
      field.value = get(key) || "";
      field.addEventListener("input", () => {
        set(key, field.value);
        remove(`${prefix}:${kind}:concluida`);
      });
    });
    document.querySelector(`[data-save-rating="${kind}"]`)?.addEventListener("click", () => {
      const invalid = fields.find((field) => !/^[1-5]$/.test(field.value));
      if (invalid) {
        result.textContent = "Preencha as sete notas com um número inteiro de 1 a 5.";
        invalid.focus();
        remove(`${prefix}:${kind}:concluida`);
        return;
      }
      const total = fields.reduce((sum, field) => sum + Number(field.value), 0);
      set(`${prefix}:${kind}:concluida`, "true");
      result.textContent = `Registro concluído nesta sessão. Pontuação: ${total}/35; use o diagnóstico de referência abaixo para interpretar a resposta.`;
    });
  });
})();
