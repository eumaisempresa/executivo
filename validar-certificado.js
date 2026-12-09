(function () {
  'use strict';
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
        const resposta = await window.EUPlusBackend.call('validateCertificate', { serial: numero });
        if (!resposta?.valid) {
          resultado.textContent = 'Não encontramos um certificado válido com esse número.';
          return;
        }
        resultado.textContent = `Certificado válido · ${resposta.courseName} · ${resposta.maskedName} · conclusão em ${resposta.completedAt}.`;
      } catch (erro) {
        resultado.textContent = 'Não foi possível consultar agora. Tente novamente mais tarde.';
      }
    });
  });
})();
