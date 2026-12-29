/* EU+ access adapter: integração opcional sobre o estado real dos cursos. */
(function (root) {
  'use strict';
  var script = document.currentScript, frontId = script && script.dataset.frontId || 'executivo';
  var config = root.EUPlusBackendConfig || {}, enabled = root.EUPlusMF_PUBLIC_ENABLED === true, storage = root.sessionStorage;
  function runBridgeReadyPreflight() {
    try { if (new URLSearchParams(root.location.search || '').get('euplusBridgePreflight') !== 'ready-only') return; } catch (_) { return; }
    if (document.getElementById('euplus-bridge-preflight')) return;
    var status = document.createElement('p');
    status.id = 'euplus-bridge-preflight';
    status.setAttribute('role', 'status');
    status.textContent = 'Preflight somente de handshake: nenhuma chamada de conta ou certificado será feita.';
    (document.body || document.documentElement).appendChild(status);
    if (!root.EUPlusCourseClient || typeof root.EUPlusCourseClient.createTransport !== 'function') { status.textContent = 'Cliente de ponte indisponível; nenhuma RPC foi enviada.'; return; }
    var url = root.EUPlusMF_BRIDGE_URL || config.euplusMfBridgeUrl || '';
    var origin = root.EUPlusMF_BRIDGE_ORIGIN || config.euplusMfBridgeOrigin || '';
    var probe = root.EUPlusCourseClient.createTransport({ enabled: enabled, bridgeUrl: url, bridgeOrigin: origin, window: root, document: document });
    if (!probe.enabled) { status.textContent = 'Ponte desabilitada ou URL/origem inválida; nenhum iframe ou RPC foi usado.'; probe.dispose(); return; }
    probe.checkReady(15000).then(function (bridgeOrigin) { status.textContent = 'Handshake ready confirmado. Pai: ' + root.location.origin + '; origem da ponte: ' + bridgeOrigin + '. Nenhuma RPC foi enviada.'; probe.dispose(); }, function (error) { status.textContent = 'Handshake ready não confirmado: ' + (error && error.message || 'sem detalhe') + '. Nenhuma RPC foi enviada.'; probe.dispose(); });
  }
  var registry = [
    { id: 'lideranca-executiva-001', key: 'euplus.executivo.v2' },
    { id: 'curso-02', key: 'euexec_fin_v1' },
    { id: 'governanca-carreira-003', key: 'eu-progress:governanca-carreira-003' },
    { id: 'curso-04', key: 'euexec_vendas_v1' },
    { id: 'curso-05', key: 'euexec_plan_v1' },
    { id: 'curso-06', key: 'euexec_ia_v1' },
    { id: 'curso-07', key: 'euexec_negociacao_v1' },
    { localKey: 'operacoes-compras-supply-chain-varejo-alimentar', prefix: 'euplus:executivo:draft:curso8:' },
    { localKey: 'gestao-mudanca-cultura', prefix: 'euplus:executivo:draft:curso9:' },
    { localKey: 'dados-analise-decisao', prefix: 'euplus:executivo:draft:curso10:' }
  ];
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function plain(v) { return !!(v && typeof v === 'object' && !Array.isArray(v)); }
  function clone(v) { try { return JSON.parse(JSON.stringify(v == null ? {} : v)); } catch (_) { return {}; } }
  function readJson(key) { try { return JSON.parse(storage.getItem(key) || '{}') || {}; } catch (_) { return {}; } }
  function writeJson(key, value) { try { storage.setItem(key, JSON.stringify(value || {})); return true; } catch (_) { return false; } }
  function merge(a, b) { var out = plain(a) ? clone(a) : {}, source = plain(b) ? b : {}; Object.keys(source).forEach(function (k) { out[k] = plain(out[k]) && plain(source[k]) ? merge(out[k], source[k]) : clone(source[k]); }); return out; }
  function readDraft(entry) {
    var out = {}, p = entry.prefix;
    for (var i = 1; i <= 7; i += 1) {
      var row = {}, base = p + 'modulo' + i + ':';
      if (storage.getItem(base + 'visitado') === 'true') row.visited = true;
      if (storage.getItem(base + 'concluido') === 'true') row.done = true;
      if (storage.getItem(base + 'quizAprovado') === 'true') row.quizPassed = true;
      if (storage.getItem(base + 'atividadeConcluida') === 'true') row.activityComplete = true;
      var answer = storage.getItem(base + 'respostaCaso'); if (answer != null) row.caseAnswer = answer;
      if (Object.keys(row).length) out['m' + i] = row;
    }
    var entries = {}; for (var b = 1; b <= 7; b += 1) { var text = storage.getItem(p + 'book:modulo' + b); if (text != null) entries['modulo' + b] = text; }
    if (Object.keys(entries).length || storage.getItem(p + 'book:concluido') === 'true') out.book = { entries: entries, complete: storage.getItem(p + 'book:concluido') === 'true' };
    if (storage.getItem(p + 'miniProva:concluida') === 'true') out.miniProva = { passed: true };
    ['initial', 'final'].forEach(function (kind) { if (storage.getItem(p + 'autoavaliacao:' + kind + ':concluida') === 'true') { out.autoavaliacao = out.autoavaliacao || {}; out.autoavaliacao[kind] = { complete: true }; } });
    return out;
  }
  function readEntry(entry) { return entry.key ? readJson(entry.key) : readDraft(entry); }
  function readState() { var courses = {}, legacy = readJson('euplus:executivo:learning:v22'); registry.forEach(function (entry) { var state = readEntry(entry); if (Object.keys(state).length) courses[entry.id || entry.localKey] = state; }); return merge(legacy, { courses: courses }); }
  function writeDraft(entry, value) {
    var p = entry.prefix, state = obj(value);
    for (var i = 1; i <= 7; i += 1) { var row = obj(state['m' + i]), base = p + 'modulo' + i + ':'; [['visitado', row.visited], ['concluido', row.done], ['quizAprovado', row.quizPassed], ['atividadeConcluida', row.activityComplete]].forEach(function (pair) { if (pair[1] === true) storage.setItem(base + pair[0], 'true'); }); if (typeof row.caseAnswer === 'string') storage.setItem(base + 'respostaCaso', row.caseAnswer); }
    if (obj(state.book).entries) Object.keys(state.book.entries).forEach(function (k) { storage.setItem(p + 'book:' + k, String(state.book.entries[k])); });
    if (state.book && state.book.complete === true) storage.setItem(p + 'book:concluido', 'true');
    if (state.miniProva && state.miniProva.passed === true) storage.setItem(p + 'miniProva:concluida', 'true');
  }
  function replaceState(value, isCurrent) {
    if (typeof isCurrent === 'function' && !isCurrent()) return false;
    var incoming = obj(value), remote = obj(incoming.courses), current = readState();
    registry.forEach(function (entry) { if (!Object.prototype.hasOwnProperty.call(remote, entry.id || entry.localKey)) return; var merged = merge(readEntry(entry), remote[entry.id || entry.localKey]); if (entry.key) writeJson(entry.key, merged); else writeDraft(entry, merged); });
    writeJson('euplus:executivo:learning:v22', merge(current, incoming)); return true;
  }
  var SNAPSHOT_PREFIX = 'euplus:executivo:local-snapshot:v1:';
  var ANONYMOUS_IDENTITY = 'anonymous';
  var currentIdentity = ANONYMOUS_IDENTITY;
  function opaqueIdentity(identity) {
    var text = String(identity || ANONYMOUS_IDENTITY), h1 = 2166136261, h2 = 2246822519, i, code;
    for (i = 0; i < text.length; i += 1) {
      code = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ code, 16777619) >>> 0;
      h2 = Math.imul(h2 ^ (code + i), 3266489917) >>> 0;
    }
    return text.length.toString(36) + '-' + h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }
  function snapshotKey(identity) { return SNAPSHOT_PREFIX + opaqueIdentity(identity); }
  function rawKeys(entry) {
    if (entry.key) return [entry.key];
    var keys = [], i, key;
    for (i = 0; i < storage.length; i += 1) { key = storage.key(i); if (key && key.indexOf(entry.prefix) === 0) keys.push(key); }
    return keys;
  }
  function snapshotState(identity) {
    var entries = {}, key;
    registry.forEach(function (entry) { rawKeys(entry).forEach(function (rawKey) { var value = storage.getItem(rawKey); if (value != null) entries[rawKey] = value; }); });
    var generic = storage.getItem('euplus:executivo:learning:v22');
    if (generic != null) entries['euplus:executivo:learning:v22'] = generic;
    writeJson(snapshotKey(identity), { version: 1, entries: entries });
  }
  function restoreSnapshot(identity) {
    var snapshot = readJson(snapshotKey(identity)), entries = obj(snapshot.entries);
    Object.keys(entries).forEach(function (key) { if (typeof entries[key] === 'string') { try { storage.setItem(key, entries[key]); } catch (_) {} } });
  }
  function clearActiveState() {
    registry.forEach(function (entry) { rawKeys(entry).forEach(function (key) { storage.removeItem(key); }); });
    storage.removeItem('euplus:executivo:learning:v22');
  }
  function clearState() {
    try {
      snapshotState(currentIdentity);
      clearActiveState();
      return true;
    } catch (_) { return false; }
  }
  function getCourses() { return registry.map(function (entry) { var item = { slug: entry.localKey || entry.id }; if (entry.id) item.courseId = entry.id; return item; }); }
  function getProgress(course) { var id = typeof course === 'string' ? course : course && (course.courseId || course.course_id || course.id || course.slug); return obj(readState().courses)[id] || {};  }
  var patched = false;
  function installEvents() {
    if (patched || !storage) return;
    var set = storage.setItem, remove = storage.removeItem;
    if (typeof set !== 'function' || typeof remove !== 'function') return;
    patched = true;
    root.addEventListener('euplus:access-mode-changed', function (event) {
      var detail = event && event.detail || {}, next = detail.mode === 'account' && detail.identityKey ? String(detail.identityKey) : ANONYMOUS_IDENTITY;
      if (next === currentIdentity) return;
      currentIdentity = next;
      try { restoreSnapshot(currentIdentity); } catch (_) {}
    });
    function notify(key) { if (!/^(?:euplus[.:]|euexec_)/.test(String(key))) return; root.dispatchEvent(new root.CustomEvent('euplus:learning-change', { detail: { key: String(key), requiresConsent: false } })); }
    try {
      storage.setItem = function (k, v) { var r = set.call(this, k, v); notify(k); return r; };
      storage.removeItem = function (k) { var r = remove.call(this, k); notify(k); return r; };
    } catch (_) {}
    try {
      var proto = Object.getPrototypeOf(storage);
      if (proto && !proto.__euplusAdapterPatched) {
        var protoSet = proto.setItem, protoRemove = proto.removeItem;
        proto.setItem = function (k, v) { var r = protoSet.call(this, k, v); if (this === storage) notify(k); return r; };
        proto.removeItem = function (k) { var r = protoRemove.call(this, k); if (this === storage) notify(k); return r; };
        proto.__euplusAdapterPatched = true;
      }
    } catch (_) {}
  }
  function removeCertificateFacade() { if (root.EUPlusCertificateClient) { try { delete root.EUPlusCertificateClient; } catch (_) { root.EUPlusCertificateClient = undefined; } } }
  function mount() {
    runBridgeReadyPreflight(); installEvents(); removeCertificateFacade(); var rootNode = document.getElementById('euplus-sync-root');
    if (!rootNode) { rootNode = document.createElement('section'); rootNode.id = 'euplus-sync-root'; rootNode.setAttribute('aria-label', 'Acesso e andamento opcional'); var host = document.querySelector('main') || document.body; if (!host) return; host.appendChild(rootNode); }
    if (rootNode.dataset.mounted === 'true') return; rootNode.dataset.mounted = 'true';
    if (!enabled) { rootNode.innerHTML = '<section class="euplus-sync-panel euplus-access-panel" aria-labelledby="euplus-sync-title"><p class="euplus-eyebrow">EU+ · acesso aberto</p><h2 id="euplus-sync-title">Acesso e andamento</h2><p>Você pode estudar sem cadastro, código ou pagamento. O cadastro e o salvamento em conta ainda não estão disponíveis.</p><p>O progresso e as respostas permanecem neste navegador. A solicitação e a emissão de certificados também não estão disponíveis.</p><p><a href="https://ails.eumaisempresa.com.br/privacidade/">Política de privacidade AILs</a></p></section>'; return; }
    var bridge = root.EUPlusFrontStagingBridge || { getMode: function () { return 'temporary'; }, getLearningState: readState, replaceLearningState: replaceState, clearLearningState: clearState, normalizeLegacy: function (v) { return v || {}; }, getCourses: getCourses, getProgress: getProgress };
    var url = root.EUPlusMF_BRIDGE_URL || config.euplusMfBridgeUrl || '', origin = root.EUPlusMF_BRIDGE_ORIGIN || config.euplusMfBridgeOrigin || (function () { try { return new URL(url).origin; } catch (_) { return ''; } }());
    var client = root.EUPlusCourseClient && root.EUPlusCourseClient.createClient ? root.EUPlusCourseClient.createClient({ enabled: enabled, bridgeUrl: url, bridgeOrigin: origin, frontId: frontId, consent: false }) : null;
    if (!client) { rootNode.innerHTML = '<section class="euplus-sync-panel euplus-access-panel"><p role="status">Sincronização opcional indisponível nesta página. O curso continua aberto e o andamento permanece local.</p></section>'; return; }
    var mounted = root.EUPlusSyncUI.mount({ root: rootNode, client: client, frontId: frontId, title: 'Acesso e andamento · EU+ ' + frontId, getCourses: function () { return bridge.getCourses(); }, getState: function () { return bridge.getLearningState(); }, clearState: function () { return bridge.clearLearningState ? bridge.clearLearningState() : false; }, replaceState: function (v, guard) { return bridge.replaceLearningState(v, guard); }, getProgress: function (course) { return bridge.getProgress(course); }, eventTarget: root });
    if (mounted && typeof mounted.destroy === 'function') { var destroy = mounted.destroy; mounted.destroy = function () { removeCertificateFacade(); return destroy.apply(mounted, arguments); }; }
  }
  root.EUPlusFrontStagingBridge = root.EUPlusFrontStagingBridge || { getMode: function () { return 'temporary'; }, getLearningState: readState, replaceLearningState: replaceState, clearLearningState: clearState, normalizeLegacy: function (v) { return v || {}; }, getCourses: getCourses, getProgress: getProgress };
  root.addEventListener('euplus:front-ready', mount, { once: true }); mount();
})(window);
