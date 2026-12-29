const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const ROOT = path.join(__dirname, '..');
const adapter = fs.readFileSync(path.join(ROOT, 'euplus-sync-adapter.js'), 'utf8');
const iaCourse = fs.readFileSync(path.join(ROOT, 'cursos/ia-gestao-executiva/curso.js'), 'utf8');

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
