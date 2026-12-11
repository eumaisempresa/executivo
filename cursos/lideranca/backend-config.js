/*
 * Endpoint /exec informado, preparado no site, mas sem conexão ativa.
 * O cliente não cria iframe nem faz chamadas enquanto syncEnabled for false.
 * Habilite somente após domínio, ações Apps Script, consentimento e testes.
 */
window.EUPlusBackendConfig = Object.freeze({
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbzzNwsgyq0r1Yj8MDMk2NbCSnJyWNv_4_4oHzeJBrhA6XFpkqvL3bIALIfSdWobk0u6/exec",
  courseId: "lideranca-executiva-001",
  syncEnabled: false,
  certificateValidationEnabled: false,
  shareAssessmentAnswers: false
});
