/** EU+ Executivo — estrutura inicial da planilha compartilhada.
 * Execute setupBase() no Apps Script vinculado à planilha vazia.
 * A função não apaga conteúdo, não ativa a API e não cria gatilhos.
 */
const EU = Object.freeze({
  SHEETS: {
    COURSES: 'Cursos',
    PROGRESS: 'Progresso',
    FAQ: 'FAQ',
    FAQ_INBOX: 'PerguntasFAQ',
    CERTS: 'Certificados'
  },
  COURSES: [
    { id: 'lideranca-executiva-001', title: 'Curso Executivo de Liderança', slug: 'lideranca', certificateCode: 'LID', moduleCount: 8, assessmentIds: ['disc', 'diagnostico'] },
    { id: 'governanca-carreira-003', title: 'Liderança Executiva: governança, sucessão e carreira', slug: 'governanca-carreira', certificateCode: 'GOV', moduleCount: 7, assessmentIds: ['auto1', 'auto2'] }
  ],
  HEADERS: {
    Cursos: ['courseId', 'titulo', 'slug', 'codigoCertificado', 'ativo', 'criadoEm'],
    Progresso: ['recordId', 'courseId', 'accessKeyHash', 'email', 'consentimentoEmail', 'progressJson', 'criadoEm', 'atualizadoEm'],
    FAQ: ['faqId', 'courseId', 'pergunta', 'resposta', 'status', 'questionIdOrigem', 'criadoEm', 'aprovadoEm'],
    PerguntasFAQ: ['questionId', 'courseId', 'pergunta', 'rascunhoIA', 'status', 'motivoRevisao', 'criadoEm', 'revisadoEm'],
    Certificados: ['serial', 'courseId', 'recordId', 'nomeCompleto', 'nomeMascarado', 'concluidoEm', 'emitidoEm', 'status']
  }
});

function setupBase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Abra o Apps Script a partir da planilha que será usada pelo curso.');
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SPREADSHEET_ID', ss.getId());
  // setupBase nunca ativa integrações; reexecute somente depois de planejar essa desativação.
  props.setProperty('BACKEND_ENABLED', 'false');
  props.setProperty('CERTIFICATE_VALIDATION_ENABLED', 'false');
  props.setProperty('FAQ_ENABLED', 'false');

  Object.keys(EU.HEADERS).forEach((name) => ensureSheet_(ss, name, EU.HEADERS[name]));
  seedCourse_(ss);
  return 'Abas conferidas. Nenhuma integração foi ativada.';
}

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  const existing = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
  const hasHeader = existing.some((value) => String(value).trim() !== '');
  if (hasHeader) {
    const same = headers.every((header, index) => String(existing[index]).trim() === header);
    if (!same) throw new Error('A aba "' + name + '" já tem cabeçalhos diferentes. Não alterei seus dados.');
  } else {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#102738').setFontColor('#ffffff');
    sheet.autoResizeColumns(1, headers.length);
  }
  return sheet;
}

function seedCourse_(ss) {
  const sheet = ss.getSheetByName(EU.SHEETS.COURSES);
  const values = sheet.getDataRange().getDisplayValues();
  EU.COURSES.forEach((course) => {
    const exists = values.slice(1).some((row) => row[0] === course.id);
    if (!exists) sheet.appendRow([course.id, course.title, course.slug, course.certificateCode, 'TRUE', new Date()]);
  });
}

/**
 * Confere permissões manualmente depois de executar setupBase().
 * Não testa a API Gemini se a chave não estiver nas Script Properties.
 */
function diagnosticoBase() {
  const props = PropertiesService.getScriptProperties();
  const ss = getSpreadsheet_();
  const result = {
    planilha: ss.getName(),
    abas: Object.values(EU.SHEETS).map((name) => ({ nome: name, encontrada: Boolean(ss.getSheetByName(name)) })),
    geminiKeyConfigurada: Boolean(props.getProperty('GEMINI_API_KEY')),
    apiGeminiAtiva: props.getProperty('FAQ_ENABLED') === 'true',
    backendAtivo: props.getProperty('BACKEND_ENABLED') === 'true',
    validacaoCertificadosAtiva: props.getProperty('CERTIFICATE_VALIDATION_ENABLED') === 'true'
  };
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

function getSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) throw new Error('SPREADSHEET_ID não configurado. Execute setupBase() na planilha vinculada.');
  return active;
}

function sheet_(name) {
  const sheet = getSpreadsheet_().getSheetByName(name);
  if (!sheet) throw new Error('A aba "' + name + '" não existe. Execute setupBase().');
  return sheet;
}
