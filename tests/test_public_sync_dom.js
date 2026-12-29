const assert = require('node:assert/strict');
const test = require('node:test');
const { JSDOM } = require('jsdom');
const UI = require('../euplus-sync-ui.js');

function dom() {
  return new JSDOM('<!doctype html><body><div id="root"></div></body>', { url: 'https://site.example/' });
}
function strictClient(calls, state) {
  let token = '';
  return {
    isEnabled: true,
    requestRegistrationCode(email) { calls.push(['mfRequestRegistrationCode', { email }]); return Promise.resolve({ sent: true }); },
    registerAccount(email, code, profile, saveProgressConsent, newsConsent) {
      calls.push(['mfRegisterAccount', { email, code, profile, saveProgressConsent, newsConsent }]);
      token = saveProgressConsent ? 'token-sync' : 'token-local';
      state.saveProgressConsent = saveProgressConsent;
      state.newsConsent = newsConsent;
      return Promise.resolve({ registered: true, accountId: email, sessionToken: token, state: { ...state } });
    },
    requestEmailCode(email) { calls.push(['mfRequestEmailCode', { email }]); return Promise.resolve({ sent: true }); },
    confirmEmailCode(email, code) { calls.push(['mfConfirmEmailCode', { email, code }]); token = 'token-login'; return Promise.resolve({ signedIn: true, accountId: email, sessionToken: token, state: { ...state } }); },
    getLearningState() { calls.push(['mfGetLearningState', { sessionToken: token, frontId: 'executivo' }]); return Promise.resolve({ found: true, revision: 4, state: { modules: { '1': true } } }); },
    saveLearningState(value, revision) { calls.push(['mfSaveLearningState', { sessionToken: token, frontId: 'executivo', state: value, expectedRevision: revision }]); return Promise.resolve({ saved: true, revision: revision + 1 }); },
    getContactMaterialsConsent() { calls.push(['mfGetContactMaterialsConsent', { sessionToken: token }]); return Promise.resolve({ consented: state.newsConsent === true }); },
    setContactMaterialsConsent(value) { calls.push(['mfSetContactMaterialsConsent', { sessionToken: token, consent: value }]); state.newsConsent = value; return Promise.resolve({ consented: value }); },
    setOptIn(value) { calls.push(['local-opt-in', value]); return value; },
    clearSession() { calls.push(['local-clear']); token = ''; },
    dispose() {}
  };
}
function tick() { return new Promise((resolve) => setImmediate(resolve)); }
async function fill(form, values) { Object.entries(values).forEach(([name, value]) => { form.elements[name].value = value; }); form.dispatchEvent(new form.ownerDocument.defaultView.Event('submit', { bubbles: true, cancelable: true })); await tick(); }

test('cadastro público aceita consentimento de progresso true e false sem aceitar automaticamente', async () => {
  for (const saveProgress of [true, false]) {
    const d = dom(), calls = [], state = { saveProgressConsent: false, newsConsent: false }, client = strictClient(calls, state);
    const mounted = UI.mount({ root: d.window.document.getElementById('root'), client, frontId: 'executivo', getState: () => ({}), replaceState: () => true, clearState: () => true, getCourses: () => [] });
    d.window.document.querySelector('[data-action="open-register"]').click();
    const form = d.window.document.querySelector('[data-register]');
    form.elements.saveProgress.checked = saveProgress;
    await fill(form, { firstName: 'Ana', currentRole: 'Gestão', desiredRole: 'Direção', email: 'ana@example.com', registrationCode: '123456' });
    assert.equal(calls.find((x) => x[0] === 'mfRegisterAccount')[1].saveProgressConsent, saveProgress);
    assert.equal(calls.some((x) => x[0] === 'mfConsentLearning'), false);
    mounted.destroy(); d.window.close();
  }
});

test('login usa apenas request/confirm de e-mail, restaura e logout isola a sessão', async () => {
  const d = dom(), calls = [], state = { saveProgressConsent: true, newsConsent: false }, client = strictClient(calls, state);
  const mounted = UI.mount({ root: d.window.document.getElementById('root'), client, frontId: 'executivo', getState: () => ({}), replaceState: () => true, clearState: () => true, getCourses: () => [] });
  d.window.document.querySelector('[data-action="open-login"]').click();
  const form = d.window.document.querySelector('[data-login]');
  await fill(form, { email: 'ana@example.com', code: '' });
  assert.equal(calls.at(-1)[0], 'mfRequestEmailCode');
  await fill(form, { email: 'ana@example.com', code: '654321' });
  assert.equal(calls.some((x) => x[0] === 'mfGetLearningState'), true);
  d.window.document.querySelector('[data-action="logout"]').click();
  assert.equal(calls.some((x) => x[0] === 'local-clear'), true);
  assert.match(d.window.document.body.textContent, /Sessão encerrada|Você saiu/i);
  mounted.destroy(); d.window.close();
});

test('coordenador expõe conflito e não chama consentimento automático', async () => {
  const calls = [], client = { getLearningState: () => { calls.push('get'); return Promise.resolve({ found: true, revision: 2, state: { remote: true } }); }, saveLearningState: () => { calls.push('save'); return Promise.resolve({ saved: true, revision: 3 }); }, setOptIn() {} };
  const coordinator = UI.createCoordinator({ client, getState: () => ({ local: true }), replaceState: () => true });
  coordinator.setIdentity('account-a');
  await assert.rejects(() => coordinator.syncAll(), /versões diferentes|escolha/i);
  assert.deepEqual(calls, ['get']);
  coordinator.close();
});

test('preferências separadas usam mfSetConsentPreferences e preservam o consentimento de progresso', async () => {
  const d = dom(), calls = [], state = { saveProgressConsent: true, newsConsent: false }, client = strictClient(calls, state);
  client.getAccountState = () => ({ saveProgressConsent: true, newsConsent: false });
  client.setConsentPreferences = (save, news) => { calls.push(['mfSetConsentPreferences', { saveProgressConsent: save, newsConsent: news }]); return Promise.resolve({ saved: true, saveProgressConsent: save, newsConsent: news }); };
  const mounted = UI.mount({ root: d.window.document.getElementById('root'), client, frontId: 'executivo', getState: () => ({}), replaceState: () => true, clearState: () => true, getCourses: () => [] });
  d.window.document.querySelector('[data-action="open-login"]').click();
  const form = d.window.document.querySelector('[data-login]');
  await fill(form, { email: 'ana@example.com', code: '654321' });
  await tick();
  const news = d.window.document.querySelector('[data-news]'); news.checked = true;
  d.window.document.querySelector('[data-action="save-news"]').click(); await tick();
  assert.deepEqual(calls.at(-1), ['mfSetConsentPreferences', { saveProgressConsent: true, newsConsent: true }]);
  assert.equal(calls.some((x) => /ContactMaterials/.test(x[0])), false);
  mounted.destroy(); d.window.close();
});
