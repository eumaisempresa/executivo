const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const ROOT = path.join(__dirname, '..');
const adapter = fs.readFileSync(path.join(ROOT, 'euplus-sync-adapter.js'), 'utf8');
const config = fs.readFileSync(path.join(ROOT, 'backend-config.js'), 'utf8');
const legacyBackend = fs.readFileSync(path.join(ROOT, 'backend-client.js'), 'utf8');
const iaCourse = fs.readFileSync(path.join(ROOT, 'cursos/ia-gestao-executiva/curso.js'), 'utf8');
const realClient = require(path.join(ROOT, 'cursos/ia-gestao-executiva/euplus-course-client.js'));
const V22_URL = 'https://script.google.com/macros/s/AKfycbzzNwsgyq0r1Yj8MDMk2NbCSnJyWNv_4_4oHzeJBrhA6XFpkqvL3bIALIfSdWobk0u6/exec?bridge=mf';
const V22_ORIGIN = 'https://n-q7ch777iarrsgay3dkgx5tm7bsyfoo7kasvozii-0lu-script.googleusercontent.com';

function makeDom() {
  const dom = new JSDOM('<!doctype html><body><div id="lista"></div><div id="pg"></div><p id="pt"></p><a id="continue"></a><span id="bookStatusIndex"></span><span id="examStatusIndex"></span><span id="activityStatus"></span><div id="cert"></div><div id="cmsg"></div><section id="euplus-sync-root"></section></body>', {
    url: 'https://site.example/cursos/ia-gestao-executiva/index.html', runScripts: 'outside-only'
  });
  const w = dom.window;
  w.EUPlusBackendConfig = { syncEnabled: true, appsScriptUrl: 'https://bridge.example/exec' };
  w.MOD = undefined;
  w.MODS = Array.from({ length: 7 }, (_, i) => `M${i + 1}`);
  w.EUPlusCourseClient = { createClient: () => ({ dispose() {}, isEnabled: true }) };
  w.EUPlusSyncUI = { mount() { return { destroy() {} }; } };
  return dom;
}

test('adaptador lê estado real da IA, emite mudanças e restaura sem apagar estado local', () => {
  const dom = makeDom();
  const w = dom.window;
  w.eval(iaCourse);
  w.eval(adapter);
  const changes = [];
  w.addEventListener('euplus:learning-change', (event) => changes.push(event.detail.key));
  w.EUExecIAState.write({ m1: { quiz: 4, caso: 2, done: 1 }, book: { complete: true }, miniProva: { passed: true }, privateNote: 'preservar' });
  const local = w.EUPlusFrontStagingBridge.getLearningState();
  assert.equal(local.courses['curso-06'].m1.done, 1);
  assert.equal(local.courses['curso-06'].book.complete, true);
  assert.equal(local.courses['curso-06'].miniProva.passed, true);
  assert.ok(changes.includes('euexec_ia_v1'));
  assert.equal(local.courses['curso-06'].privateNote, 'preservar');
  w.EUPlusFrontStagingBridge.replaceLearningState({ courses: { 'curso-06': { m2: { done: 1 }, book: { complete: true } } } });
  const restored = JSON.parse(w.sessionStorage.getItem('euexec_ia_v1'));
  assert.equal(restored.m1.done, 1);
  assert.equal(restored.m2.done, 1);
  assert.equal(restored.privateNote, 'preservar');
  dom.window.close();
});

test('adaptador mantém chaves efetivas distintas para finanças e vendas', () => {
  const dom = makeDom();
  const w = dom.window;
  w.sessionStorage.setItem('euexec_fin_v1', JSON.stringify({ m1: { done: 1 } }));
  w.sessionStorage.setItem('euexec_vendas_v1', JSON.stringify({ m2: { done: 1 } }));
  w.eval(adapter);
  const state = w.EUPlusFrontStagingBridge.getLearningState();
  assert.equal(state.courses['curso-02'].m1.done, 1);
  assert.equal(state.courses['curso-04'].m2.done, 1);
  assert.equal(state.courses['curso-02'].m2, undefined);
  assert.equal(state.courses['curso-04'].m1, undefined);
  dom.window.close();
});

test('snapshots locais isolam A e B, restauram A e preservam anônimo e campos desconhecidos', () => {
  const dom = makeDom();
  const w = dom.window;
  w.sessionStorage.setItem('euexec_fin_v1', JSON.stringify({ m1: { done: 1 }, unknown: { keep: 'yes' } }));
  w.sessionStorage.setItem('euplus:executivo:learning:v22', JSON.stringify({ unknownTop: { keep: true } }));
  w.eval(adapter);
  const bridge = w.EUPlusFrontStagingBridge;
  const access = (mode, identityKey = '') => w.dispatchEvent(new w.CustomEvent('euplus:access-mode-changed', { detail: { mode, identityKey } }));
  const clear = () => assert.equal(bridge.clearLearningState(), true);

  clear();
  access('account', 'ana@example.com');
  bridge.replaceLearningState({ courses: { 'curso-02': { m1: { done: 1 }, unknown: { keep: 'A' } } }, unknownTop: { owner: 'A' } });
  clear();
  access('temporary');
  bridge.replaceLearningState({ courses: { 'curso-02': { m2: { done: 1 }, anonymousOnly: true } } });
  clear();
  access('account', 'bia@example.com');
  assert.equal(JSON.stringify(bridge.getLearningState().courses), '{}');
  bridge.replaceLearningState({ courses: { 'curso-02': { m3: { done: 1 }, unknown: { keep: 'B' } } }, unknownTop: { owner: 'B' } });
  clear();
  access('temporary');
  assert.equal(bridge.getLearningState().courses['curso-02'].m2.done, 1);
  assert.equal(bridge.getLearningState().courses['curso-02'].m3, undefined);
  clear();
  access('account', 'ana@example.com');
  const restored = bridge.getLearningState();
  assert.equal(restored.courses['curso-02'].m1.done, 1);
  assert.equal(JSON.stringify(restored.courses['curso-02'].unknown), '{"keep":"A"}');
  assert.equal(JSON.stringify(restored.unknownTop), '{"owner":"A"}');
  assert.equal(restored.courses['curso-02'].m2, undefined);
  assert.equal(restored.courses['curso-02'].m3, undefined);
  assert.equal(w.sessionStorage.getItem('euexec_fin_v1') !== null, true);
  assert.equal(Array.from({ length: w.sessionStorage.length }, (_, i) => w.sessionStorage.key(i)).some((key) => key.includes('ana@example.com') || key.includes('bia@example.com')), false);
  dom.window.close();
});

test('integração pública monta V22, mantém legado e certificados desligados e cobre curso 10', async () => {
  const dom = makeDom();
  const w = dom.window;
  w.eval(config);
  w.eval(legacyBackend);
  assert.equal(w.EUPlusBackend, undefined);
  assert.equal(w.EUPlusBackendConfig.syncEnabled, false);
  assert.equal(w.EUPlusBackendConfig.certificateValidationEnabled, false);
  assert.equal(w.EUPlusBackendConfig.shareAssessmentAnswers, false);
  assert.equal(w.EUPlusMF_PUBLIC_ENABLED, true);
  assert.equal(w.EUPlusMF_BRIDGE_URL, V22_URL);
  assert.equal(w.EUPlusMF_BRIDGE_ORIGIN, V22_ORIGIN);

  let created;
  let createdClient;
  w.EUPlusCourseClient = {
    createClient(options) {
      created = options;
      createdClient = realClient.createClient(Object.assign({}, options, { window: w, document: w.document }));
      return createdClient;
    }
  };
  let mountedClient;
  w.EUPlusSyncUI = { mount(options) { mountedClient = options.client; return { destroy() {} }; } };
  w.eval(adapter);
  assert.ok(created, 'cliente V22 deve ser criado com o gate público ativo');
  assert.equal(created.enabled, true);
  assert.equal(mountedClient, createdClient);
  assert.ok(mountedClient, 'UI V22 deve montar com o cliente criado');
  assert.equal(w.document.querySelectorAll('iframe').length, 0, 'a montagem local não deve iniciar iframe ou tráfego remoto');
  assert.equal(w.EUPlusCertificateClient, undefined, 'nenhum cliente de certificado deve ser habilitado');

  const course10 = fs.readFileSync(path.join(ROOT, 'cursos/dados-analise-decisao/index.html'), 'utf8');
  assert.match(course10, /backend-config\.js/);
  assert.match(course10, /euplus-sync-adapter\.js/);
  dom.window.close();
});
