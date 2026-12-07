# Curso Executivo de Liderança EU+

Site educacional estático para apoiar o Curso Executivo de Liderança da EU+. O percurso tem oito módulos, carga horária estimada de 19 horas, duas autoavaliações educativas, página de referências e uma folha de trabalho imprimível. O cliente de ponte está incluído, mas a URL do Apps Script continua vazia e a sincronização desativada; portanto, não há chamadas remotas e o progresso continua no `localStorage` do navegador.

## Abrir o curso localmente

É possível abrir `index.html` no navegador, mas executar um servidor local evita diferenças de comportamento entre navegadores e permite testar os caminhos como no site publicado. Com Python 3 instalado, na pasta do projeto execute:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`. Para encerrar o servidor, use `Ctrl+C` no terminal.

## Rodar os testes

Instale a dependência de desenvolvimento uma única vez e execute os testes de integridade:

```bash
python3 -m pip install -r requirements-dev.txt
python3 -m unittest discover -s tests -v
```

A verificação cobre a estrutura dos documentos, destinos de links internos, arquivos JavaScript e CSS referenciados, a configuração ainda desativada do Apps Script, as respostas corretas dos quizzes e a consistência dos oito títulos da ementa. Para conferir a experiência interativa, abra os oito módulos, conclua os quizzes, responda às autoavaliações e verifique a tela do certificado no mesmo navegador.

## Estrutura do projeto

- `index.html`: página inicial, navegação por seções, visão geral, módulos, avaliações, materiais e progresso.
- `style.css`: estilos compartilhados e tema visual. As páginas dos módulos usam componentes específicos mantidos nesta folha.
- `script.js`: navegação por seções, progresso, quizzes e requisitos do certificado.
- `avaliacoes.js`: questionários educativos de perfil e competências, renderização de resultados e registro local.
- `backend-config.js`: configuração do Apps Script, com URL vazia e sincronização desligada por padrão.
- `backend-client.js`: cliente da ponte HTML Service; fica inerte enquanto a sincronização estiver desligada.
- `modulos/modulo1.html` até `modulos/modulo8.html`: conteúdo, exercícios e quiz de cada módulo.
- `avaliacoes/perfil.html` e `avaliacoes/diagnostico.html`: autoavaliações.
- `certificado.html` e `concluido.html`: emissão local do certificado e próximos passos.
- `materiais/plano-de-acao.html`: plano imprimível de aplicação 30–60–90 dias.
- `referencias.html`: fontes consultadas e notas sobre limites dos modelos usados no curso.
- `tests/`: testes automáticos para regressões estruturais e curriculares.

## Como editar com segurança

Ao alterar cores, tipografia, espaçamento, botões ou componentes comuns, edite `style.css`; não volte a inserir blocos extensos de `<style>` em cada módulo. O arquivo compartilhado contém regras-base e ajustes específicos de componentes, porque alguns módulos têm diagramas e cartões próprios.

Cada página de módulo carrega `../style.css` e, para os scripts, `../backend-config.js`, `../backend-client.js` e `../script.js`, nessa ordem. Preserve em cada `<body>` o atributo `data-modulo` com o número correspondente. Mantenha as questões dentro de `.area-quiz`, as perguntas em `.pergunta-quiz`, as alternativas em `.opcao-quiz` com `data-correta="true"` em uma única alternativa, e o botão `.botao-concluir`. O JavaScript exige que todas as questões sejam respondidas e que pelo menos 70% estejam corretas. Nos quizzes atuais de cinco questões, isso equivale a quatro acertos.

As autoavaliações carregam `backend-config.js`, `backend-client.js`, `script.js` e `avaliacoes.js`, nessa ordem. Para alterar itens, interpretações ou ações sugeridas, edite os arrays em `avaliacoes.js` e não apresente os questionários como instrumentos validados. Atualizações dos elementos curriculares devem ser refletidas também em `index.html`, `certificado.html`, `concluido.html` e no teste curricular.

## Links de materiais pendentes

Alguns materiais externos ainda exibem “Link a inserir”. Esses espaços foram mantidos intencionalmente para que a equipe EU+ acrescente os endereços definitivos. Não substitua os rótulos por endereços estimados nem por links de exemplo. A folha `materiais/plano-de-acao.html` já está disponível localmente e pode ser impressa ou salva em PDF pelo navegador.

## Progresso e certificado

O curso usa `localStorage`, vinculado à origem do site e ao perfil do navegador. Trocar de navegador ou dispositivo, usar navegação privada ou limpar os dados do site pode fazer o progresso desaparecer. A conclusão local não é uma validação segura: o conteúdo armazenado pode ser alterado pelo usuário e o certificado emitido no navegador não tem código de verificação externa. Para certificação oficial verificável, será necessária validação em servidor ou conferência institucional.

O certificado é liberado neste protótipo depois dos oito módulos e das duas autoavaliações. As autoavaliações são atividades de reflexão e não são necessárias para comprovar competência profissional; a regra de liberação pode ser alterada em `script.js` se a política do curso mudar.

## Integração futura com Google Apps Script

O cliente `backend-client.js` foi incluído nas páginas do curso, mas `backend-config.js` mantém `appsScriptUrl` vazio e `syncEnabled`/`shareAssessmentAnswers` como `false`. Assim, o cliente retorna sem criar iframe e não faz requisições ao Apps Script. Ative-o somente após confirmar o novo domínio, configurar `SITE_ORIGIN` no Apps Script, testar a implantação e implementar a interface de conta, consentimento e exclusão; até lá, o curso permanece funcional no modo local.

## Conteúdo e referências

As referências sobre inteligência emocional, desenvolvimento de equipes, mudança organizacional, curva de mudança e comunicação não verbal estão reunidas em `referencias.html`. Os modelos são tratados como lentes didáticas e não como diagnósticos, estágios universais ou regras de previsão. A autoavaliação inspirada no vocabulário DISC foi criada para o curso e não passou por validação psicométrica.
