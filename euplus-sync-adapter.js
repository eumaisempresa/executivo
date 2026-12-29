/* EU+ access adapter: conteúdo público; integração opcional e desabilitada sem backend validado. */
(function (root) {
  'use strict';
  var script = document.currentScript, frontId = script && script.dataset.frontId || 'executivo', rootNode = document.getElementById('euplus-sync-root');
  var config = root.EUPlusBackendConfig || {};
  var enabled = config.syncEnabled === true;
  var certificateEnabled = false;

  function removeCertificateFacade() {
    if (root.EUPlusCertificateClient) {
      try { delete root.EUPlusCertificateClient; } catch (_) { root.EUPlusCertificateClient = undefined; }
    }
  }

  function createCertificateFacade(client) {
    function forward(method, args) {
      if (!client || typeof client[method] !== 'function') return Promise.reject(new Error('Operação de certificado não disponível.'));
      return client[method].apply(client, args);
    }
    return {
      hasSession: function () { return Boolean(client && typeof client.getSessionToken === 'function' && client.getSessionToken()); },
      setCertificateConsent: function (consent) { return forward('setCertificateConsent', [consent]); },
      setCertificateDisplayConsent: function (consent) { return forward('setCertificateDisplayConsent', [consent]); },
      startModuleQuiz: function (courseId, moduleNumber) { return forward('startModuleQuiz', [courseId, moduleNumber]); },
      submitModuleQuiz: function (courseId, attemptToken, answerOptionIndex) { return forward('submitModuleQuiz', [courseId, attemptToken, answerOptionIndex]); },
      saveCertificateEvidence: function (courseId, books) { return forward('saveCertificateEvidence', [courseId, books]); },
      getFinalAssessment: function (courseId) { return forward('getFinalAssessment', [courseId]); },
      startFinalAssessment: function (courseId) { return forward('startFinalAssessment', [courseId]); },
      submitFinalAssessment: function (courseId, attemptToken, fields) { return forward('submitFinalAssessment', [courseId, attemptToken, fields]); },
      getCourseCertificationStatus: function (courseId) { return forward('getCourseCertificationStatus', [courseId]); },
      issueCourseCertificate: function (courseId, printedName) { return forward('issueCourseCertificate', [courseId, printedName, true]); }
    };
  }

  function mount() {
    removeCertificateFacade();
    if (!rootNode || rootNode.dataset.mounted === 'true') return;
    rootNode.dataset.mounted = 'true';
    if (!enabled) {
      rootNode.innerHTML = '<section class="euplus-sync-panel euplus-access-panel" aria-labelledby="euplus-sync-title"><p class="euplus-eyebrow">EU+ · acesso aberto</p><h2 id="euplus-sync-title">Acesso e andamento</h2><p>Você pode estudar sem cadastro, código ou pagamento. O cadastro e o salvamento em conta ainda não estão disponíveis.</p><p>O progresso e as respostas ficam apenas nesta sessão e serão perdidos ao recarregar ou fechar a página. Você pode imprimir ou salvar o Book em PDF e baixar uma cópia dos dados; esta cópia não pode ser importada automaticamente.</p><p>A solicitação e a emissão de certificados também não estão disponíveis.</p><p><a href="https://ails.eumaisempresa.com.br/privacidade/">Política de privacidade AILs</a></p></section>';
      return;
    }
    var storage = root.sessionStorage, stateKey = 'euplus:executivo:learning:v22';
    var bridge = root.EUPlusFrontStagingBridge || {
      getMode: function () { return 'temporary'; },
      getLearningState: function () { try { return JSON.parse(storage.getItem(stateKey) || '{}'); } catch (_) { return {}; } },
      replaceLearningState: function (value, isCurrent) { if (typeof isCurrent === 'function' && !isCurrent()) return false; try { storage.setItem(stateKey, JSON.stringify(value || {})); return true; } catch (_) { return false; } },
      clearLearningState: function () { try { storage.removeItem(stateKey); return true; } catch (_) { return false; } },
      normalizeLegacy: function (value) { return value || {}; },
      getCourses: function () { return []; },
      getProgress: function () { return {}; }
    };
    var legacyRoot = document.getElementById('euplus-legacy-recovery');
    if (legacyRoot && root.EUPlusLegacyRecovery) root.EUPlusLegacyRecovery.mountLegacyRecovery({
      root: legacyRoot,
      frontId: frontId,
      storage: root.localStorage,
      eventTarget: root,
      getMode: function () { return { mode: bridge.getMode() }; },
      getState: function () { return bridge.getLearningState(); },
      replaceState: function (value, isCurrent) { return bridge.replaceLearningState(value, isCurrent); },
      normalizeLegacy: function (value) { return bridge.normalizeLegacy(value); }
    });
    var bridgeUrl = root.EUPlusMF_BRIDGE_URL || config.appsScriptUrl || '';
    var bridgeOrigin = root.EUPlusMF_BRIDGE_ORIGIN || (function () { try { return new URL(bridgeUrl).origin; } catch (_) { return ''; } }());
    var client = root.EUPlusCourseClient && root.EUPlusCourseClient.createClient ? root.EUPlusCourseClient.createClient({ enabled: enabled, bridgeUrl: bridgeUrl, bridgeOrigin: bridgeOrigin, frontId: frontId, consent: false }) : null;
    if (enabled && !client) { rootNode.innerHTML = '<section class="euplus-sync-panel euplus-access-panel"><p role="status">Sincronização opcional indisponível nesta página. O curso continua aberto e o andamento permanece local.</p></section>'; return; }
    if (certificateEnabled && typeof client.revokeCertificateDisplayByToken === 'function') {
      root.EUPlusCertificateRevocationClient = {
        revokeCertificateDisplayByToken: function (token) { return client.revokeCertificateDisplayByToken(token); }
      };
    }
    ['issueCourseCertificate', 'issueGuestCourseCertificate'].forEach(function (method) {
      if (!certificateEnabled) return;
      if (typeof client[method] !== 'function') return;
      var issue = client[method];
      client[method] = function () {
        var issuanceIdentity = bridge.getAccountIdentity ? bridge.getAccountIdentity() : '';
        var courseId = arguments[0];
        return issue.apply(client, arguments).then(function (result) {
          if (root.EUPlusCertificateDelivery && typeof root.EUPlusCertificateDelivery.receiveIssueResult === 'function') {
            root.EUPlusCertificateDelivery.receiveIssueResult(result, courseId, issuanceIdentity);
          }
          return result;
        });
      };
    });
    if (certificateEnabled) root.EUPlusCertificateClient = createCertificateFacade(client);
    var dispose = client.dispose;
    client.dispose = function () {
      removeCertificateFacade();
      return typeof dispose === 'function' ? dispose.apply(client, arguments) : undefined;
    };
    var mounted = root.EUPlusSyncUI.mount({
      root: rootNode,
      client: client,
      frontId: frontId,
      title: 'Acesso e andamento · EU+ ' + frontId,
      getCourses: function () { return bridge.getCourses(); },
      getState: function () { return bridge.getLearningState(); },
      clearState: function () { return bridge.clearLearningState ? bridge.clearLearningState() : false; },
      replaceState: function (value, isCurrent) { return bridge.replaceLearningState(value, isCurrent); },
      getProgress: function (course) { return bridge.getProgress(course); },
      eventTarget: root
    });
    if (mounted && typeof mounted.destroy === 'function') {
      var destroy = mounted.destroy;
      mounted.destroy = function () {
        removeCertificateFacade();
        return destroy.apply(mounted, arguments);
      };
    }
  }
  root.addEventListener('euplus:front-ready', mount, { once: true });
  mount();
})(window);
