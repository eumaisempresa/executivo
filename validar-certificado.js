(function () {
  'use strict';
  const RESPONSE_KEYS = new Set(['valid', 'firstName', 'date']);
  const FIRST_NAME_PATTERN = /^[\p{L}][\p{L}'’-]{0,79}$/u;

  function isRealIsoDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }

  function parsePublicValidation(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (Object.keys(raw).some((key) => !RESPONSE_KEYS.has(key))) return null;
    if (raw.valid !== true) return { valid: false };
    if (typeof raw.firstName !== 'string' || !FIRST_NAME_PATTERN.test(raw.firstName.trim()) || !isRealIsoDate(raw.date)) return null;
    return { valid: true, firstName: raw.firstName.trim(), date: raw.date };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formValidacao');
    const campo = document.getElementById('numeroCertificado');
    const resultado = document.getElementById('resultadoValidacao');
    form?.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      const numero = (campo?.value || '').trim().toUpperCase();
      if (!numero) {
        resultado.textContent = 'Digite o número que aparece no certificado.';
        campo?.focus();
        return;
      }
      const config = window.EUPlusBackendConfig;
      if (!config?.certificateValidationEnabled || !window.EUPlusBackend) {
        resultado.textContent = 'A validação on-line ainda não está ativa. Nenhum número foi enviado.';
        return;
      }
      resultado.textContent = 'Consultando o registro…';
      try {
        const resposta = parsePublicValidation(await window.EUPlusBackend.call('validateCertificate', { serial: numero }));
        if (!resposta || !resposta.valid) {
          resultado.textContent = 'Não encontramos um certificado válido com esse número.';
          return;
        }
        resultado.textContent = `Certificado válido · ${resposta.firstName} · conclusão em ${resposta.date}.`;
      } catch (erro) {
        resultado.textContent = 'Não foi possível consultar agora. Tente novamente mais tarde.';
      }
    });
  });
})();
