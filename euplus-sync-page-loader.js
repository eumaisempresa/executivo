/* Carrega os mesmos recursos V22 usados na página de cada curso, também em módulos, Books e avaliações. */
(function (root) {
  'use strict';
  var doc = root && root.document, current = doc && doc.currentScript;
  if (!doc || !current || root.__EUPlusSyncPageLoaderStarted) return;
  root.__EUPlusSyncPageLoaderStarted = true;
  var siteRoot;
  try { siteRoot = new URL('.', current.src); } catch (_) { return; }
  var version = '20261229-v22';
  var panel = doc.getElementById('euplus-sync-root');
  if (!panel) {
    panel = doc.createElement('section');
    panel.id = 'euplus-sync-root';
    panel.setAttribute('aria-label', 'Acesso e andamento opcional');
    var host = doc.querySelector('main') || doc.body;
    if (host) host.appendChild(panel);
  }
  var style = doc.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('euplus-sync-ui.css?v=' + version, siteRoot).href;
  doc.head.appendChild(style);
  function showFailure() {
    if (!panel) return;
    panel.innerHTML = '<section class="euplus-sync-panel euplus-access-panel" role="status"><p class="euplus-eyebrow">EU+ · acesso aberto</p><h2>Acesso e andamento</h2><p>Não foi possível carregar o painel de conta nesta página. O curso continua aberto; você pode voltar à página do curso para tentar novamente.</p></section>';
  }
  function load(file, ready, attributes) {
    if (ready && ready()) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var item = doc.createElement('script');
      item.async = false;
      item.src = new URL(file + '?v=' + version, siteRoot).href;
      if (attributes) Object.keys(attributes).forEach(function (key) { item.setAttribute(key, attributes[key]); });
      item.onload = resolve;
      item.onerror = function () { reject(new Error('Recurso EU+ não carregado.')); };
      doc.head.appendChild(item);
    });
  }
  load('backend-config.js', function () { return root.EUPlusMF_PUBLIC_ENABLED === true; })
    .then(function () { return load('euplus-sync-ui.js', function () { return !!root.EUPlusSyncUI; }); })
    .then(function () { return load('cursos/ia-gestao-executiva/euplus-course-client.js', function () { return !!root.EUPlusCourseClient; }); })
    .then(function () { return load('euplus-sync-adapter.js', function () { return false; }, { 'data-front-id': 'executivo' }); })
    .catch(showFailure);
})(window);
