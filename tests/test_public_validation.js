const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const SOURCE = fs.readFileSync(path.join(ROOT, 'validar-certificado.js'), 'utf8');

async function query(response) {
  const dom = new JSDOM('<form id="formValidacao"><input id="numeroCertificado"><p id="resultadoValidacao"></p></form>', {
    url: 'https://trilhas.eumaisempresa.com.br/executivo/validar-certificado.html',
    runScripts: 'outside-only'
  });
  dom.window.EUPlusBackendConfig = { certificateValidationEnabled: true };
  dom.window.EUPlusBackend = { call: async () => response };
  dom.window.eval(SOURCE);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  const input = dom.window.document.getElementById('numeroCertificado');
  input.value = 'EU-TESTE-2026-000001';
  dom.window.document.getElementById('formValidacao').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise((resolve) => setImmediate(resolve));
  const text = dom.window.document.getElementById('resultadoValidacao').textContent;
  dom.window.close();
  return text;
}

test('consulta pública válida revela somente primeiro nome e data', async () => {
  const result = await query({ valid: true, firstName: 'João', date: '2026-12-28' });
  assert.equal(result, 'Certificado válido · João · conclusão em 2026-12-28.');
  assert.doesNotMatch(result, /EU-TESTE|curso|status|código|nome completo/i);
});

test('consulta inválida não revela dados pessoais', async () => {
  const result = await query({ valid: false });
  assert.equal(result, 'Não encontramos um certificado válido com esse número.');
});

test('consulta rejeita nome e data inválidos sem renderizar resposta', async () => {
  const result = await query({ valid: true, firstName: '<script>', date: '2026-02-30' });
  assert.equal(result, 'Não encontramos um certificado válido com esse número.');
  assert.doesNotMatch(result, /script|2026/);
});
