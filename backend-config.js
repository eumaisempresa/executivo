/*
 * Cliente de ponte preparado no site, mas ainda sem conexão ativa.
 * Configure a URL /exec e habilite a sincronização somente após o domínio,
 * a implantação Apps Script e os testes controlados estarem confirmados.
 * Até lá, o curso usa apenas localStorage e não faz chamadas remotas.
 */
window.EUPlusBackendConfig = Object.freeze({
  appsScriptUrl: "",
  syncEnabled: false,
  shareAssessmentAnswers: false
});
