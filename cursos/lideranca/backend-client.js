/* Cliente de ponte EU+ para o site estático. Requer backend-config.js.
 * Não cria a conta nem envia dados automaticamente; a interface chama call() após opt-in.
 */
(function () {
  'use strict';
  const config = window.EUPlusBackendConfig;
  const bridgeAllowed = config && (config.syncEnabled === true || config.certificateValidationEnabled === true);
  if (!bridgeAllowed || !config.appsScriptUrl) return;

  const scriptUrl = String(config.appsScriptUrl);
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(scriptUrl)) {
    console.error('URL Apps Script inválida; sincronização permanece desligada.');
    return;
  }

  const CHANNEL = 'euplus-course-v1';
  const pending = new Map();
  let requestNumber = 0;
  let bridgeOrigin = '';
  let readyResolve;
  const readyPromise = new Promise((resolve, reject) => {
    readyResolve = resolve;
  });

  const frame = document.createElement('iframe');
  frame.title = 'Serviço de sincronização opcional EU+';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:absolute;width:1px;height:1px;left:-10000px;top:auto;border:0;';
  frame.src = scriptUrl;
  if (document.body) document.body.appendChild(frame);
  else document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(frame);
  }, { once: true });

  function isGoogleScriptOrigin(origin) {
    try {
      const url = new URL(origin);
      return url.protocol === 'https:' &&
        (url.hostname === 'script.google.com' || url.hostname === 'googleusercontent.com' ||
         url.hostname.endsWith('.googleusercontent.com'));
    } catch (error) { return false; }
  }

  window.addEventListener('message', function (event) {
    if (!frame.contentWindow || event.source !== frame.contentWindow) return;
    if (!isGoogleScriptOrigin(event.origin) || event.data?.channel !== CHANNEL) return;

    if (event.data.type === 'ready') {
      bridgeOrigin = event.origin;
      readyResolve();
      return;
    }
    if (event.data.type !== 'response' || typeof event.data.requestId !== 'string') return;
    const item = pending.get(event.data.requestId);
    if (!item) return;
    clearTimeout(item.timeout);
    pending.delete(event.data.requestId);
    if (event.data.ok) item.resolve(event.data.result);
    else item.reject(new Error(String(event.data.error || 'Falha no serviço.')));
  });

  window.EUPlusBackend = Object.freeze({
    call: async function (action, payload) {
      await Promise.race([readyPromise, new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Tempo limite ao conectar ao serviço.')), 20000))]);
      const requestId = 'r' + (++requestNumber) + '-' + Date.now();
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          pending.delete(requestId);
          reject(new Error('A solicitação expirou. Tente novamente.'));
        }, 30000);
        pending.set(requestId, { resolve: resolve, reject: reject, timeout: timeout });
        frame.contentWindow.postMessage({
          channel: CHANNEL,
          type: 'request',
          requestId: requestId,
          action: String(action),
          payload: payload || {}
        }, bridgeOrigin);
      });
    }
  });
})();
