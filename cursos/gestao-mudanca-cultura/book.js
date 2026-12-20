(() => {
  const body = document.body;
  const sequence = body.dataset.courseSequence || "7";
  const storageKey = `euplus:executivo:draft:curso${sequence}:book`;
  const fields = [...document.querySelectorAll("[data-book-entry]")];
  const result = document.getElementById("book-result");
  const get = (key) => { try { return sessionStorage.getItem(key); } catch (_) { return null; } };
  const set = (key, value) => { try { sessionStorage.setItem(key, value); } catch (_) { /* sessão indisponível */ } };
  const remove = (key) => { try { sessionStorage.removeItem(key); } catch (_) { /* sessão indisponível */ } };
  const countText = (field) => field.value.trim().length;

  fields.forEach((field) => {
    const key = `${storageKey}:modulo${field.dataset.bookEntry}`;
    field.value = get(key) || "";
    const update = () => {
      set(key, field.value);
      const count = countText(field);
      const countLabel = document.querySelector(`[data-book-count="${field.dataset.bookEntry}"]`);
      if (countLabel) countLabel.textContent = `${count} / 80 caracteres`;
      remove(`${storageKey}:concluido`);
    };
    field.addEventListener("input", update);
    update();
  });

  document.getElementById("validate-book")?.addEventListener("click", () => {
    const incomplete = fields.find((field) => countText(field) < 80);
    if (incomplete) {
      result.textContent = `Complete a resposta do Módulo ${incomplete.dataset.bookEntry} com pelo menos 80 caracteres.`;
      incomplete.focus();
      remove(`${storageKey}:concluido`);
      return;
    }
    set(`${storageKey}:concluido`, "true");
    result.textContent = "Book validado nesta sessão: sete respostas com o mínimo de 80 caracteres. Imprima ou salve em PDF se quiser guardar uma cópia.";
  });
})();
