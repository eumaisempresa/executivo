const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.join(__dirname, '..');
const SLUGS = ['ia-gestao-executiva', 'lideranca', 'financas-estrategia', 'governanca-carreira', 'operacao-vendas-b2b', 'planejamento-indicadores'];

function loadClient(slug) {
  return require(path.join(ROOT, 'cursos', slug, 'euplus-course-client.js'));
}

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(full) : entry.isFile() && entry.name.endsWith('.html') ? [full] : [];
  });
}

function mockBridge() {
  const calls = [];
  const listeners = {};
  const leaf = { length: 0, postMessage(message, origin) {
    calls.push({ message, origin });
    queueMicrotask(() => listeners.message({
      origin,
      source: leaf,
      data: { channel: 'euplus-course-v1', type: 'response', requestId: message.requestId, ok: true, result: { sessionToken: 'session-v22' } }
    }));
  }};
  const parent = { length: 1, frames: [leaf] };
  const frame = { contentWindow: parent, style: {}, setAttribute() {}, title: '', src: '' };
  const document = { body: { appendChild() {
    queueMicrotask(() => listeners.message({ origin: 'https://bridge.example', source: leaf, data: { channel: 'euplus-course-v1', type: 'ready' } }));
  }}, createElement() { return frame; } };
  const window = { location: { href: 'https://site.example/' }, addEventListener(type, fn) { listeners[type] = fn; }, removeEventListener() {} };
  return { calls, window, document };
}

test('clientes Executivo usam exatamente os campos de cadastro e progresso V22', () => {
  for (const slug of SLUGS) {
    const source = fs.readFileSync(path.join(ROOT, 'cursos', slug, 'euplus-course-client.js'), 'utf8');
    assert.match(source, /function registerAccount\(email, code, profile, saveProgressConsent, newsConsent\)/, slug);
    assert.match(source, /email: cleanEmail, code: cleanCode, profile:/, slug);
    assert.doesNotMatch(source, /mfRegisterAccount'.*accessToken:/, slug);
    assert.doesNotMatch(source, /mfRegisterAccount'.*frontId:/, slug);
    assert.match(source, /Object\.assign\(base, \{ progress: whitelistProgress\(progress\) \}\)/, slug);
    assert.doesNotMatch(source, /mfSaveCourseProgress'.*consent:/, slug);
    assert.match(source, /mfSaveLearningState'.*state \}\)/, slug);
    assert.doesNotMatch(source, /mfSaveLearningState'.*consent:/, slug);
  }
});

test('cadastro mockado envia código de seis dígitos e consentimentos booleanos, sem rede real', async () => {
  const bridge = mockBridge();
  const client = loadClient('ia-gestao-executiva').createClient({
    enabled: true, bridgeUrl: 'https://bridge.example/exec', bridgeOrigin: 'https://bridge.example',
    frontId: 'executivo', window: bridge.window, document: bridge.document
  });
  await client.registerAccount('Aluno@Example.com', '123 456', { firstName: 'Aluno', currentRole: 'Gestão', desiredRole: 'Direção', email: 'ignored@example.com' }, true, false);
  assert.equal(bridge.calls.length, 1);
  assert.deepEqual(bridge.calls[0].message.payload, {
    email: 'aluno@example.com', code: '123456',
    profile: { firstName: 'Aluno', currentRole: 'Gestão', desiredRole: 'Direção', email: 'aluno@example.com', whatsapp: '' },
    saveProgressConsent: true, newsConsent: false
  });
  client.dispose();
});

test('salvamento e aprendizagem mockados exigem opt-in e não enviam consent extra V22', async () => {
  const bridge = mockBridge();
  const client = loadClient('ia-gestao-executiva').createClient({
    enabled: true, bridgeUrl: 'https://bridge.example/exec', bridgeOrigin: 'https://bridge.example',
    frontId: 'executivo', window: bridge.window, document: bridge.document
  });
  await assert.rejects(async () => client.saveCourseProgress('curso-06', { modules: { 1: true } }), /Opt-in explícito/);
  client.setOptIn(true);
  client.setSessionToken('session-v22');
  await client.saveCourseProgress('curso-06', { modules: { 1: true } });
  await client.getCourseProgress('curso-06');
  await client.getLearningState();
  await client.saveLearningState({ modules: { 1: true } }, 3);
  const payloads = bridge.calls.slice(0).map((entry) => entry.message.payload);
  assert.deepEqual(payloads[0], { sessionToken: 'session-v22', frontId: 'executivo', courseId: 'curso-06', progress: { modulos: { '1': { concluido: true } }, books: {}, avaliacoes: {} } });
  assert.deepEqual(payloads[1], { sessionToken: 'session-v22', frontId: 'executivo', courseId: 'curso-06' });
  assert.deepEqual(payloads[2], { sessionToken: 'session-v22', frontId: 'executivo' });
  assert.deepEqual(payloads[3], { sessionToken: 'session-v22', frontId: 'executivo', expectedRevision: 3, state: { modules: { 1: true } } });
  for (const payload of payloads) assert.equal(Object.hasOwn(payload, 'consent'), false);
  client.dispose();
});

test('cliente desabilitado não cria iframe nem tenta backend', async () => {
  const bridge = mockBridge();
  const client = loadClient('ia-gestao-executiva').createClient({ enabled: false, frontId: 'executivo', window: bridge.window, document: bridge.document });
  assert.equal(client.isEnabled, false);
  await assert.rejects(() => client.registerAccount('a@b.com', '123456', { firstName: 'A', currentRole: 'B', desiredRole: 'C' }, true, false), /desabilitada|bridge/i);
  assert.equal(bridge.calls.length, 0);
});

test('estado de aprendizagem acima de 18000 caracteres é rejeitado antes da ponte', async () => {
  const bridge = mockBridge();
  const client = loadClient('ia-gestao-executiva').createClient({ enabled: true, bridgeUrl: 'https://bridge.example/exec', bridgeOrigin: 'https://bridge.example', frontId: 'executivo', window: bridge.window, document: bridge.document });
  client.setOptIn(true); client.setSessionToken('session-v22');
  await assert.rejects(() => client.saveLearningState({ text: 'x'.repeat(18001) }, 1), /18000/);
  assert.equal(bridge.calls.length, 0);
  client.dispose();
});

test('loader V22 está em todas as páginas internas e curso 10 carrega cliente antes do adapter', () => {
  const courseRoot = path.join(ROOT, 'cursos');
  const activityNames = new Set(['book.html', 'mini-prova.html', 'avaliacao.html', 'autoavaliacao.html', 'diagnostico.html', 'perfil.html']);
  const learningPages = htmlFiles(courseRoot).filter((file) => {
    const parts = path.relative(courseRoot, file).split(path.sep);
    const normalizedName = parts.at(-1).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return parts.length >= 3 || (parts.length === 2 && activityNames.has(normalizedName));
  });
  assert.ok(learningPages.length >= 111, `Esperadas pelo menos 111 páginas de aprendizagem; encontradas ${learningPages.length}`);
  for (const file of learningPages) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /euplus-sync-page-loader\.js\?v=20261229-v22/, path.relative(ROOT, file));
  }
  const loader = fs.readFileSync(path.join(ROOT, 'euplus-sync-page-loader.js'), 'utf8');
  for (const resource of ['backend-config.js', 'euplus-sync-ui.js', 'cursos/ia-gestao-executiva/euplus-course-client.js', 'euplus-sync-adapter.js']) {
    assert.ok(loader.includes(resource), `Loader deve carregar ${resource}`);
  }
  const course10 = fs.readFileSync(path.join(courseRoot, 'dados-analise-decisao', 'index.html'), 'utf8');
  const clientAt = course10.indexOf('../ia-gestao-executiva/euplus-course-client.js');
  const adapterAt = course10.indexOf('../../euplus-sync-adapter.js');
  assert.ok(clientAt >= 0 && adapterAt > clientAt, 'Curso 10 deve carregar cliente V22 antes do adapter');
});
