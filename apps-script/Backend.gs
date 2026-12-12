/** EU+ Executivo — serviço do web app Apps Script.
 * Os controles permanecem desligados por padrão nas Script Properties.
 */
function doGet() {
  const template = HtmlService.createTemplateFromFile('Bridge');
  const origins = (PropertiesService.getScriptProperties().getProperty('ALLOWED_SITE_ORIGINS') || '')
    .split(',').map((value) => value.trim()).filter(Boolean);
  template.allowedOriginsJson = JSON.stringify(origins);
  return template.evaluate().setTitle('EU+ Executivo — conexão segura')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Chamado pelo Bridge.html. Restringe cada chamada a uma lista fechada de operações. */
function backendRequest(action, payload) {
  const name = String(action || '');
  const data = payload && typeof payload === 'object' ? payload : {};
  if (name === 'askFaq') {
    if (PropertiesService.getScriptProperties().getProperty('FAQ_ENABLED') !== 'true') {
      throw new Error('O FAQ ainda não está ativo.');
    }
    return responderPerguntaFaq_(data);
  }
  if (name === 'validateCertificate') {
    if (PropertiesService.getScriptProperties().getProperty('CERTIFICATE_VALIDATION_ENABLED') !== 'true') {
      throw new Error('A validação de certificados ainda não está ativa.');
    }
    return validarCertificado_(data);
  }
  if (PropertiesService.getScriptProperties().getProperty('BACKEND_ENABLED') !== 'true') {
    throw new Error('O salvamento remoto ainda não está ativo.');
  }
  switch (name) {
    case 'saveProgress': return salvarProgresso_(data);
    case 'getProgress': return lerProgresso_(data);
    case 'deleteMyData': return apagarDadosDoUsuario_(data);
    case 'issueCertificate': return emitirCertificado_(data);
    default: throw new Error('Operação não reconhecida.');
  }
}

function salvarProgresso_(payload) {
  const course = cursoAtivo_(payload.courseId);
  const recordId = validarRecordId_(payload.recordId);
  const accessKey = validarAccessKey_(payload.accessKey);
  if (payload.consent !== true) throw new Error('É necessário confirmar a opção de salvar o progresso.');
  const cleanProgress = normalizarProgresso_(payload.progress, course);
  const progressJson = JSON.stringify(cleanProgress);
  if (progressJson.length > 12000) throw new Error('O progresso excede o limite permitido.');

  const emailConsent = payload.emailConsent === true;
  const email = emailConsent ? validarEmail_(payload.email) : '';
  const sheet = sheet_(EU.SHEETS.PROGRESS);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const rows = sheet.getDataRange().getValues();
    const rowIndex = rows.findIndex((row, index) => index > 0 && row[0] === recordId && row[1] === course.id);
    const hash = hashSecret_(accessKey);
    const now = new Date();
    if (rowIndex >= 1) {
      if (rows[rowIndex][2] !== hash) throw new Error('Não foi possível autenticar este registro.');
      const createdAt = rows[rowIndex][6] || now;
      sheet.getRange(rowIndex + 1, 1, 1, 8).setValues([[recordId, course.id, hash, email, emailConsent, progressJson, createdAt, now]]);
    } else {
      sheet.appendRow([recordId, course.id, hash, email, emailConsent, progressJson, now, now]);
    }
  } finally {
    lock.releaseLock();
  }
  return { saved: true, courseId: course.id, updatedAt: new Date().toISOString() };
}

function lerProgresso_(payload) {
  const course = cursoAtivo_(payload.courseId);
  const row = localizarRegistro_(payload, course.id);
  if (!row) return { found: false };
  return { found: true, courseId: course.id, progress: JSON.parse(row.progressJson), updatedAt: iso_(row.updatedAt) };
}

function apagarDadosDoUsuario_(payload) {
  const course = cursoAtivo_(payload.courseId);
  const recordId = validarRecordId_(payload.recordId);
  const accessKey = validarAccessKey_(payload.accessKey);
  const sheet = sheet_(EU.SHEETS.PROGRESS);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const values = sheet.getDataRange().getValues();
    const rowNumber = values.findIndex((row, index) => index > 0 && row[0] === recordId && row[1] === course.id) + 1;
    if (rowNumber <= 1 || values[rowNumber - 1][2] !== hashSecret_(accessKey)) {
      throw new Error('Não foi possível autenticar este registro.');
    }
    sheet.deleteRow(rowNumber);
    const certs = sheet_(EU.SHEETS.CERTS);
    const certRows = certs.getDataRange().getValues();
    for (let i = certRows.length - 1; i >= 1; i -= 1) {
      if (certRows[i][1] === course.id && certRows[i][2] === recordId) certs.deleteRow(i + 1);
    }
  } finally {
    lock.releaseLock();
  }
  return { deleted: true };
}

function emitirCertificado_(payload) {
  const course = cursoAtivo_(payload.courseId);
  const recordId = validarRecordId_(payload.recordId);
  const accessKey = validarAccessKey_(payload.accessKey);
  const fullName = String(payload.fullName || '').trim().replace(/\s+/g, ' ');
  if (fullName.length < 3 || fullName.length > 100) throw new Error('Informe um nome entre 3 e 100 caracteres.');
  const row = localizarRegistro_({ recordId, accessKey }, course.id);
  if (!row) throw new Error('Não há progresso salvo para este registro.');
  const progress = JSON.parse(row.progressJson);
  const modulesComplete = Array.from({ length: course.moduleCount }, (_, i) => progress.modulos[String(i + 1)]?.concluido === true).every(Boolean);
  const evaluationsComplete = course.assessmentIds.every((id) => progress.avaliacoes[id]?.concluida === true);
  if (!modulesComplete || !evaluationsComplete) throw new Error('Os módulos e as duas autoavaliações deste curso precisam constar no progresso salvo.');

  const certSheet = sheet_(EU.SHEETS.CERTS);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const rows = certSheet.getDataRange().getValues();
    const existing = rows.slice(1).find((item) => item[1] === course.id && item[2] === recordId && item[7] === 'ATIVO');
    if (existing) return { serial: existing[0], completedAt: iso_(existing[5]), maskedName: existing[4], existing: true };
    const year = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy');
    const prefix = 'EU-' + course.certificateCode + '-' + year + '-';
    const sequence = rows.slice(1).reduce((max, item) => {
      const serial = String(item[0] || '');
      if (!serial.startsWith(prefix)) return max;
      const parsed = Number(serial.slice(prefix.length));
      return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
    }, 0) + 1;
    const serial = prefix + String(sequence).padStart(6, '0');
    const completedAt = new Date();
    const maskedName = mascararNome_(fullName);
    certSheet.appendRow([serial, course.id, recordId, fullName, maskedName, completedAt, new Date(), 'ATIVO']);
    return { serial, completedAt: completedAt.toISOString(), maskedName, existing: false };
  } finally {
    lock.releaseLock();
  }
}

function validarCertificado_(payload) {
  const serial = String(payload.serial || '').trim().toUpperCase();
  if (!/^EU-[A-Z0-9]{2,8}-20\d{2}-\d{6}$/.test(serial)) return { valid: false };
  const rows = sheet_(EU.SHEETS.CERTS).getDataRange().getValues();
  const row = rows.slice(1).find((item) => String(item[0]).toUpperCase() === serial && item[7] === 'ATIVO');
  if (!row) return { valid: false };
  const course = cursoAtivo_(row[1]);
  return { valid: true, serial, courseName: course.title, maskedName: String(row[4]), completedAt: formatDate_(row[5]) };
}

function localizarRegistro_(payload, courseId) {
  const recordId = validarRecordId_(payload.recordId);
  const accessKey = validarAccessKey_(payload.accessKey);
  const rows = sheet_(EU.SHEETS.PROGRESS).getDataRange().getValues();
  const row = rows.slice(1).find((item) => item[0] === recordId && item[1] === courseId);
  if (!row || row[2] !== hashSecret_(accessKey)) throw new Error('Não foi possível autenticar este registro.');
  return { recordId: row[0], courseId: row[1], progressJson: String(row[5] || '{}'), updatedAt: row[7] };
}

function normalizarProgresso_(input, course) {
  if (!input || typeof input !== 'object') throw new Error('O progresso informado é inválido.');
  const modulesIn = input.modulos && typeof input.modulos === 'object' ? input.modulos : {};
  const evaluationsIn = input.avaliacoes && typeof input.avaliacoes === 'object' ? input.avaliacoes : {};
  const modulos = {};
  for (let n = 1; n <= course.moduleCount; n += 1) {
    const item = modulesIn[String(n)];
    if (item?.concluido === true) modulos[String(n)] = { concluido: true };
  }
  const avaliacoes = {};
  course.assessmentIds.forEach((name) => {
    if (evaluationsIn[name]?.concluida === true) avaliacoes[name] = { concluida: true };
  });
  return { modulos, avaliacoes };
}

function cursoAtivo_(courseId) {
  const id = String(courseId || '').trim();
  const rows = sheet_(EU.SHEETS.COURSES).getDataRange().getValues();
  const row = rows.slice(1).find((item) => item[0] === id && String(item[4]).toUpperCase() === 'TRUE');
  if (!row) throw new Error('O curso solicitado não está cadastrado ou ativo.');
  const config = EU.COURSES.find((item) => item.id === row[0]);
  if (!config) throw new Error('A configuração do curso não está disponível no código do Apps Script.');
  return { id: row[0], title: row[1], certificateCode: row[3], moduleCount: config.moduleCount, assessmentIds: config.assessmentIds };
}

function validarRecordId_(value) {
  const id = String(value || '').trim().toLowerCase();
  if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error('Identificador do registro inválido.');
  return id;
}

function validarAccessKey_(value) {
  const key = String(value || '').trim();
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(key)) throw new Error('Chave de acesso inválida.');
  return key;
}

function validarEmail_(value) {
  const email = String(value || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('O e-mail informado não parece válido.');
  return email;
}

function hashSecret_(value) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8);
  return bytes.map((byte) => ('0' + ((byte + 256) % 256).toString(16)).slice(-2)).join('');
}

function mascararNome_(name) {
  return name.split(/\s+/).filter(Boolean).map((part) => part.charAt(0).toLocaleUpperCase('pt-BR') + '****').join(' ');
}

function iso_(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function formatDate_(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : Utilities.formatDate(date, Session.getScriptTimeZone(), 'dd/MM/yyyy');
}
