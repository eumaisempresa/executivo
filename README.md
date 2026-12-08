# Curso Executivo de Liderança EU+

Site educacional estático e gratuito para o Curso Executivo de Liderança EU⁺. O percurso reúne oito módulos, carga horária estimada de 19 horas, duas autoavaliações educativas, referências e cinco materiais de apoio orientados, com impressão ou PDF. O acesso não exige cadastro, e-mail nem pagamento. O progresso fica no navegador; não há sincronização entre dispositivos.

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
- `backend-config.js`: endereço `/exec` do Apps Script informado, com sincronização desligada por padrão.
- `backend-client.js`: cliente da ponte HTML Service; fica inerte enquanto a sincronização estiver desligada.
- `modulos/modulo1.html` até `modulos/modulo8.html`: conteúdo, exercícios e quiz de cada módulo.
- `avaliacoes/perfil.html` e `avaliacoes/diagnostico.html`: autoavaliações.
- `certificado.html` e `concluido.html`: emissão local do certificado e próximos passos.
- `materiais/`: plano de ação, guia SWOT, guia SMART, modelos de feedback e apostila, em páginas imprimíveis; os quatro últimos também têm PDFs para baixar.
- `referencias.html`: fontes consultadas e notas sobre limites dos modelos usados no curso.
- `tests/`: testes automáticos para regressões estruturais e curriculares.

## Como editar com segurança

Ao alterar cores, tipografia, espaçamento, botões ou componentes comuns, edite `style.css`; não volte a inserir blocos extensos de `<style>` em cada módulo. O arquivo compartilhado contém regras-base e ajustes específicos de componentes, porque alguns módulos têm diagramas e cartões próprios.

Cada página de módulo carrega `../style.css` e, para os scripts, `../backend-config.js`, `../backend-client.js` e `../script.js`, nessa ordem. Preserve em cada `<body>` o atributo `data-modulo` com o número correspondente. Mantenha as questões dentro de `.area-quiz`, as perguntas em `.pergunta-quiz`, as alternativas em `.opcao-quiz` com `data-correta="true"` em uma única alternativa, e o botão `.botao-concluir`. O JavaScript exige que todas as questões sejam respondidas e que pelo menos 70% estejam corretas. Nos quizzes atuais de cinco questões, isso equivale a quatro acertos.

As autoavaliações carregam `backend-config.js`, `backend-client.js`, `script.js` e `avaliacoes.js`, nessa ordem. Para alterar itens, interpretações ou ações sugeridas, edite os arrays em `avaliacoes.js` e não apresente os questionários como instrumentos validados. Atualizações dos elementos curriculares devem ser refletidas também em `index.html`, `certificado.html`, `concluido.html` e no teste curricular.

## Materiais de apoio

Os cinco materiais ficam abertos, sem cadastro. Os guias e a apostila trazem instruções e exemplos fictícios junto aos campos. O plano de ação e as páginas dos guias podem ser impressos ou salvos como PDF pelo navegador; quatro materiais também têm PDFs prontos para baixar. Respostas escritas nos campos não são enviadas ao curso. Para conservar as anotações, salve uma cópia em PDF no seu dispositivo.

## Progresso e certificado

O site salva localmente no navegador o progresso dos oito módulos, as notas dos quizzes e os resultados resumidos das autoavaliações. As respostas brutas não são enviadas ao servidor nem sincronizadas com outro dispositivo. Os registros locais podem desaparecer quando os dados do site forem apagados ou a navegação privada for encerrada.

O certificado é gerado no próprio navegador após os oito módulos e as duas autoavaliações. Ele não tem validação externa: o registro local pode ser alterado e não há código de verificação institucional. As autoavaliações são atividades educativas de reflexão, não instrumentos validados de certificação profissional.

## Integração futura com Google Apps Script

A URL do Apps Script está registrada em `backend-config.js`, mas `syncEnabled` permanece `false`. Por isso, o cliente de ponte não cria conexão nem envia dados. O projeto Apps Script ainda não tem ações de gravação, leitura ou exclusão, e o site ainda não oferece tela de adesão ou de gestão dos dados.

A proposta é manter o curso aberto no modo local e oferecer uma opção separada para quem quiser sincronizar. A adesão seria explícita. Um código de recuperação permitiria continuar em outro dispositivo sem obrigar a informar e-mail; o e-mail poderia ser informado opcionalmente para recuperação ou para lembretes escolhidos pelo aluno. Notas e lembretes teriam consentimentos próprios, separados do progresso. A tela também precisará permitir consultar e apagar os dados individuais.

A primeira etapa de sincronização deve guardar apenas o progresso. O armazenamento de notas e o envio de lembretes podem ser adicionados depois de testes, sempre opcionais. Chaves de serviços, como a do Gemini, ficam nas Script Properties do Apps Script e nunca no JavaScript público do site. A sincronização só deve ser ativada depois que o domínio personalizado, a implantação, o consentimento e a exclusão forem testados de ponta a ponta.

## Conteúdo e referências

As referências sobre inteligência emocional, desenvolvimento de equipes, mudança organizacional, curva de mudança e comunicação não verbal estão reunidas em `referencias.html`. Os modelos são tratados como lentes didáticas e não como diagnósticos, estágios universais ou regras de previsão. A autoavaliação inspirada no vocabulário DISC foi criada para o curso e não passou por validação psicométrica.
