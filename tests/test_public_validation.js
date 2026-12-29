const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const SOURCE = fs.readFileSync(path.join(ROOT, 'validar-certificado.js'), 'utf8');

async function query(response) {
  const dom = new JSDOM('<form id="formValidacao"><input id="numeroCertificado"><button id="consultarCertificado" type="submit">Consultar</button><p id="resultadoValidacao"></p></form>', {
    url: 'https://trilhas.eumaisempresa.com.br/executivo/validar-certificado.html',
    runScripts: 'outside-only'
  });
  dom.window.EUPlusMF_CONFIG = { bridgeUrl: 'https://bridge.example/exec', bridgeOrigin: 'https://bridge.example' };
  dom.window.EUPlusCourseClient = { createTransport: () => ({ enabled: true, request: async () => response }) };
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
  assert.equal(result, 'Registro ativo · primeiro nome: João · data de conclusão: 2026-12-28.');
  assert.doesNotMatch(result, /EU-TESTE|curso|status|código|nome completo/i);
});

test('consulta inválida não revela dados pessoais', async () => {
  const result = await query({ valid: false });
  assert.equal(result, 'Nenhum registro público autorizado corresponde a esse código.');
});

test('consulta rejeita nome e data inválidos sem renderizar resposta', async () => {
  const result = await query({ valid: true, firstName: '<script>', date: '2026-02-30' });
  assert.equal(result, 'Nenhum registro público autorizado corresponde a esse código.');
  assert.doesNotMatch(result, /script|2026/);
});
