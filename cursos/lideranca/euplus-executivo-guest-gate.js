(function (root) {
  'use strict';
  if (!root || !root.document) return;
  var cfg = root.EUPlusExecutiveGateConfig || {};
  if (cfg.enabled !== true) return;

  var doc = root.document, body = doc.body;
  if (!body || cfg.frontId !== 'executivo' || !root.EUPlusCourseClient) return;
  var gate = doc.createElement('div');
  gate.id = 'euplus-executivo-guest-gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'euplus-guest-title');
  gate.innerHTML = '<section class="euplus-guest-panel"><p class="eyebrow">EU+ Executivo · acesso ao curso</p><h1 id="euplus-guest-title">Confirme seu e-mail para continuar</h1><p>Digite seu e-mail para receber um código de uso único. O código expira em 10 minutos e o passe validado vale 60 dias.</p><p class="notice">Este é um acesso de visitante por código: não há cadastro, login, sincronização de progresso, certificado ou promessa de retomada entre dispositivos. O progresso fica apenas nesta sessão do navegador.</p><form data-request><label>E-mail<input name="email" type="email" autocomplete="email" maxlength="254" required></label><button type="submit">Solicitar código</button><button type="button" class="secondary" data-existing>Já tenho um código</button></form><form data-verify hidden><p class="muted">Use o código de 6 dígitos que você já recebeu; não é necessário solicitar outro.</p><label>E-mail do código<input name="email" type="email" autocomplete="email" maxlength="254" required></label><label>Código recebido<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required></label><div><button type="submit">Validar e liberar</button> <button type="button" class="secondary" data-resend>Solicitar/reemitir código</button> <button type="button" class="secondary" data-back>Voltar</button></div></form><p data-status role="status" aria-live="polite"></p></section>';
  body.appendChild(gate);
  body.classList.add('euplus-executivo-gate-locked');
  Array.prototype.slice.call(body.children).forEach(function (el) { if (el !== gate) { el.inert = true; el.setAttribute('aria-hidden', 'true'); } });
  var requestForm = gate.querySelector('[data-request]'), verifyForm = gate.querySelector('[data-verify]'), status = gate.querySelector('[data-status]'), requestEmail = requestForm.elements.email, verifyEmail = verifyForm.elements.email, code = verifyForm.elements.code;
  var client = root.EUPlusCourseClient.createClient({ enabled: cfg.bridgeEnabled === true, bridgeUrl: cfg.bridgeUrl || '', bridgeOrigin: cfg.bridgeOrigin || '', frontId: 'executivo', consent: false, privacyPolicyVersion: cfg.privacyPolicyVersion || '' });
  var panel = gate.querySelector('.euplus-guest-panel'), entryNote = doc.createElement('p'), policyNote = doc.createElement('p'), policyLink = doc.createElement('a');
  entryNote.className = 'notice'; entryNote.textContent = 'A formação é aberta e sem cobrança.';
  policyNote.appendChild(doc.createTextNode('Antes de informar seu e-mail, leia a '));
  policyLink.href = cfg.privacyPolicyUrl || 'https://www.eumaisempresa.com.br/politica-de-privacidade';
  policyLink.target = '_blank'; policyLink.rel = 'noopener noreferrer'; policyLink.textContent = 'Política de privacidade AILs';
  policyNote.appendChild(policyLink); panel.insertBefore(entryNote, requestForm); panel.insertBefore(policyNote, requestForm);
  var ACCESS_KEY = 'euplus:executivo:guest-access:v1';
  function say(message, error) { status.textContent = message || ''; status.className = error ? 'error' : ''; }
  function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim()); }
  function cleanCode(value) { return String(value || '').replace(/\s/g, ''); }
  function lockRelease() {
    body.classList.remove('euplus-executivo-gate-locked');
    Array.prototype.slice.call(body.children).forEach(function (el) { if (el !== gate) { el.inert = false; el.removeAttribute('aria-hidden'); } });
    gate.remove();
  }
  function saveToken(token) { try { root.sessionStorage.setItem(ACCESS_KEY, token); } catch (_) {} }
  function readToken() { try { return root.sessionStorage.getItem(ACCESS_KEY) || ''; } catch (_) { return ''; } }
  function requestCode(email) { if (!client.isEnabled) return Promise.reject(new Error('A ponte de acesso ainda não está configurada nesta cópia.')); return client.requestCourseAccessCode(email); }
  function validateSaved() { var token = readToken(); if (!token || !client.isEnabled) return Promise.resolve(false); return client.validateCourseAccess(token).then(function (result) { if (result && result.valid === true) { lockRelease(); return true; } return false; }).catch(function () { return false; }); }
  requestForm.addEventListener('submit', function (event) { event.preventDefault(); var email = requestEmail.value.trim().toLowerCase(); if (!validEmail(email)) return say('Confira o endereço de e-mail.', true); say('Enviando o código…'); requestCode(email).then(function () { verifyEmail.value = email; requestForm.hidden = true; verifyForm.hidden = false; code.focus(); say('Código enviado. Digite o código recebido ou use “Já tenho um código”.'); }).catch(function (error) { say(error.message || 'Não foi possível enviar o código.', true); }); });
  verifyForm.addEventListener('submit', function (event) { event.preventDefault(); var email = verifyEmail.value.trim().toLowerCase(), value = cleanCode(code.value); if (!validEmail(email) || !/^\d{6}$/.test(value)) return say('Informe o e-mail e o código de 6 dígitos.', true); say('Validando o código…'); client.verifyCourseAccessCode(email, value).then(function (result) { if (!result || !result.accessToken) throw new Error('O servidor não retornou um passe de acesso.'); saveToken(result.accessToken); lockRelease(); }).catch(function (error) { say(error.message || 'Código não validado.', true); }); });
  gate.querySelector('[data-existing]').addEventListener('click', function () { requestForm.hidden = true; verifyForm.hidden = false; verifyEmail.value = requestEmail.value; code.focus(); say('Informe o e-mail e o código de 6 dígitos que você já recebeu.'); });
  gate.querySelector('[data-resend]').addEventListener('click', function () { var email = verifyEmail.value.trim().toLowerCase(); if (!validEmail(email)) return say('Confira o endereço de e-mail.', true); say('Solicitando outro código…'); requestCode(email).then(function () { code.value = ''; say('Novo código enviado; ele substitui o anterior.'); }).catch(function (error) { say(error.message || 'Não foi possível solicitar outro código.', true); }); });
  gate.querySelector('[data-back]').addEventListener('click', function () { verifyForm.hidden = true; requestForm.hidden = false; requestEmail.value = verifyEmail.value; say(''); requestEmail.focus(); });
  validateSaved().then(function (released) { if (!released) requestEmail.focus(); });
})(typeof window !== 'undefined' ? window : null);
