(function () {
  'use strict';

  var ALLOWED_RESPONSE_KEYS = ['date', 'firstName', 'valid'];
  var FIRST_NAME_PATTERN = /^[\p{L}][\p{L}'’-]{0,79}$/u;

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function hasExactKeys(value, expected) {
    var actual = Object.keys(value).sort();
    return actual.length === expected.length && actual.every(function (key, index) {
      return key === expected[index];
    });
  }

  function isRealIsoDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var parts = value.split('-').map(Number);
    var date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return date.getUTCFullYear() === parts[0] &&
      date.getUTCMonth() === parts[1] - 1 &&
      date.getUTCDate() === parts[2];
  }

  // Fail closed if the shared backend adds any field to its public contract.
  function parsePublicValidation(raw) {
    if (!isObject(raw) || typeof raw.valid !== 'boolean') return null;
    if (raw.valid === false) {
      return hasExactKeys(raw, ['valid']) ? { valid: false } : null;
    }
    if (!hasExactKeys(raw, ALLOWED_RESPONSE_KEYS)) return null;
    if (typeof raw.firstName !== 'string' || raw.firstName.trim() !== raw.firstName ||
        !FIRST_NAME_PATTERN.test(raw.firstName) || !isRealIsoDate(raw.date)) return null;
    return { valid: true, firstName: raw.firstName, date: raw.date };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('formValidacao');
    var campo = document.getElementById('numeroCertificado');
    var botao = document.getElementById('consultarCertificado');
    var resultado = document.getElementById('resultadoValidacao');
    var config = window.EUPlusMF_CONFIG || {};
    var bridgeUrl = typeof config.bridgeUrl === 'string' ? config.bridgeUrl : '';
    var bridgeOrigin = typeof config.bridgeOrigin === 'string' ? config.bridgeOrigin : '';
    var transport = window.EUPlusCourseClient && bridgeUrl && bridgeOrigin
      ? window.EUPlusCourseClient.createTransport({
          enabled: true,
          bridgeUrl: bridgeUrl,
          bridgeOrigin: bridgeOrigin,
          timeoutMs: 15000,
          window: window,
          document: document
        })
      : null;

    if (!form || !campo || !botao || !resultado) return;
    if (!transport || !transport.enabled) {
      botao.disabled = true;
      resultado.textContent = 'A consulta pública está indisponível no momento.';
      return;
    }

    form.addEventListener('submit', async function (evento) {
      evento.preventDefault();
      var serial = (campo.value || '').trim().toUpperCase();
      if (!/^[A-Z0-9-]{12,80}$/.test(serial)) {
        resultado.textContent = 'Confira o código impresso no certificado e tente novamente.';
        campo.focus();
        return;
      }

      botao.disabled = true;
      resultado.textContent = 'Consultando o registro…';
      try {
        var response = await transport.request('mfValidateCourseCertificate', { serial: serial });
        var certificate = parsePublicValidation(response);
        if (!certificate || certificate.valid !== true) {
          resultado.textContent = 'Nenhum registro público autorizado corresponde a esse código.';
          return;
        }
        resultado.textContent = 'Registro ativo · primeiro nome: ' + certificate.firstName +
          ' · data de conclusão: ' + certificate.date + '.';
      } catch (error) {
        resultado.textContent = 'Não foi possível concluir a consulta agora. Tente novamente mais tarde.';
      } finally {
        botao.disabled = false;
      }
    });
  });
})();
