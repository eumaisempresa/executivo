# Catálogo EU⁺ Executivo

Site educacional estático, gratuito e aberto. A raiz do site é o catálogo geral; o curso canônico **Liderança** fica em `cursos/lideranca/` e reúne sete módulos curriculares, duas autoavaliações educativas, cinco materiais de apoio e um complemento opcional de 2 horas. O curso não exige cadastro, e-mail nem pagamento. O progresso continua local enquanto a sincronização opcional não for ativada.

A trilha completa reúne 10 cursos × 7 módulos (70 módulos) e carga horária total estimada de 117h30.

O **Curso 7 — Negociação e comunicação executiva** fica em `cursos/negociacao-comunicacao-executiva/`, com conteúdo-fonte em Markdown e sete módulos gerados. O acesso ao curso é aberto, sem código. O modelo aprovado prevê cadastro opcional para salvar progresso e cadastro necessário ao solicitar certificado; o fluxo de salvamento opcional ainda não está habilitado nesta integração, então respostas e progresso ficam apenas na sessão do navegador. O Curso 7, isoladamente, não emite certificado. A habilitação do salvamento opcional é uma pendência de acesso cross-track, pois a sincronização compartilhada continua desligada; a integração acrescenta este curso sem alterar outros fluxos da trilha.

O **Curso 10 — Dados e análise para decisão** está em `cursos/dados-analise-decisao/` e disponível no catálogo, com sete módulos, Book preenchível/imprimível, mini-prova aplicada e conteúdo-fonte em Markdown. Respostas e progresso ficam no `sessionStorage` desta sessão; a carga individual estimada permanece em 14 horas.

## Abrir o curso localmente

É possível abrir `index.html` no navegador, mas executar um servidor local evita diferenças de comportamento entre navegadores e permite testar os caminhos como no site publicado. A home do catálogo é `index.html`; a página do curso fica em `cursos/lideranca/index.html`. Com Python 3 instalado, na pasta do projeto execute:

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

A verificação cobre os caminhos antigos e novos, os links internos, o catálogo, o estado desativado do Apps Script, os consentimentos, a recuperação por chave, as respostas dos quizzes e os requisitos do certificado. Para conferir a experiência de Liderança, abra os sete módulos curriculares, conclua os quizzes e as autoavaliações e confira o status na home; Ética e Legado é opcional. Para validar o Curso 7, execute `python3 scripts/build_course7.py` antes dos testes; a reconstrução usa `Markdown`, listado em `requirements-dev.txt`.

## Estrutura do projeto

- `index.html`: catálogo geral, preenchido a partir de `catalogo-cursos.json`.
- `cursos/lideranca/`: pasta canônica do curso atual, com suas páginas, scripts, estilos, avaliações, materiais e certificado.
- `cursos/negociacao-comunicacao-executiva/`: Curso 7; `conteudo.md` é a fonte editável e `scripts/build_course7.py` reconstrói as sete aulas e `curso-data.js`.
- `curso-executivo-lideranca.html`: alias legado para a página canônica **Liderança**; não é um curso separado.
- `catalogo.css` e `catalogo.js`: apresentação e leitura segura dos dados públicos do catálogo.
- `validar-certificado.html`: consulta preparada, desativada até a publicação e os testes do backend.
- `backend-config.js`: URL pública do Apps Script e controles desligados. Nunca coloque chaves secretas neste arquivo.
- `backend-client.js`: ponte de integração compartilhada do portal e da validação de certificados.
- `apps-script/`: arquivos `.gs`, HTML de ponte, manifesto e instruções de instalação para a planilha.
- `CNAME`: configuração do domínio próprio; preserve este arquivo ao organizar pastas.
- `cursos/README.md`: padrão para nomes de pastas, recebimento e organização dos próximos cursos.
- `cursos/governanca-carreira/`: curso distinto **Governança e Carreira**, publicado no catálogo; aborda governança, sucessão e carreira executiva.
- `cursos/curso-executivo-lideranca/` e as rotas antigas de Liderança na raiz: aliases de compatibilidade, não cursos adicionais nem fontes canônicas. Preserve-os para não quebrar endereços antigos.
- `avaliacoes/`, `materiais/` e `modulos/` na raiz: páginas de redirecionamento de Liderança para endereços antigos; não editar conteúdo de curso nesses locais.
- `tests/`: testes automáticos para regressões estruturais e curriculares.

Os arquivos de aula, avaliações, materiais, estilos e scripts mantidos de cada curso ficam dentro de sua pasta em `cursos/`; os diretórios curriculares de módulos usam sempre `modulos/`, sem acento. No nível raiz permanecem o catálogo, os componentes compartilhados do portal, a integração geral, a validação de certificados e os redirecionamentos legados de Liderança.

## Como editar com segurança

Ao alterar cores, tipografia, espaçamento, botões ou componentes comuns de Liderança, edite `cursos/lideranca/style.css`; não volte a inserir blocos extensos de `<style>` em cada módulo. O arquivo compartilhado contém regras-base e ajustes específicos de componentes, porque alguns módulos têm diagramas e cartões próprios.

As páginas em `cursos/lideranca/modulos/` usam `../style.css` e carregam `../backend-config.js`, `../backend-client.js` e `../script.js`. Preserve em cada `<body>` o atributo `data-modulo` com o número correspondente. Mantenha as questões dentro de `.area-quiz`, as perguntas em `.pergunta-quiz`, as alternativas em `.opcao-quiz` com `data-correta="true"` em uma única alternativa, e o botão `.botao-concluir`. O JavaScript exige que todas as questões sejam respondidas e que pelo menos 70% estejam corretas. Nos quizzes atuais de cinco questões, isso equivale a quatro acertos.

As autoavaliações carregam `backend-config.js`, `backend-client.js`, `script.js` e `avaliacoes.js`, nessa ordem. Para alterar itens, interpretações ou ações sugeridas, edite os arrays em `cursos/lideranca/avaliacoes.js` e não apresente os questionários como instrumentos validados. Atualizações dos elementos curriculares devem ser refletidas na página do curso, no certificado, na página de conclusão e nos testes.

## Materiais de apoio

Os cinco materiais ficam abertos, sem cadastro. Os guias e a apostila trazem instruções e exemplos fictícios junto aos campos. O plano de ação e as páginas dos guias podem ser impressos ou salvos como PDF pelo navegador; quatro materiais também têm PDFs prontos para baixar. Respostas escritas nos campos não são enviadas ao curso. Para conservar as anotações, salve uma cópia em PDF no seu dispositivo.

## Progresso e certificado

O site salva localmente no navegador o progresso dos sete módulos curriculares, as notas dos quizzes e os resultados resumidos das autoavaliações. As respostas brutas não são enviadas ao servidor. Os registros locais podem desaparecer quando os dados do site forem apagados ou a navegação privada for encerrada. A retenção prevista para dados não permanentes é de 180 dias após a última atividade, mas não há expurgo ativo comprovado sem backend. O navegador separa o armazenamento por endereço de origem; portanto, o progresso em `github.io`, no domínio próprio e em `localhost` é independente.

A emissão de certificado está bloqueada enquanto não houver backend de validação ativo e testado. Não há emissão, impressão ou exportação de certificado local nem registro permanente falso. A página de consulta e a emissão com serial controlado estão preparadas, mas precisam do Apps Script ativo e de testes. O estado enviado pelo navegador também não comprova, sozinho, que uma pessoa respondeu de forma legítima; uma certificação com prova forte exige validação das atividades no servidor. As autoavaliações são exercícios educativos, não instrumentos psicométricos validados.

## Integração futura com Google Apps Script

A URL do Apps Script está registrada em `backend-config.js`, mas a sincronização e a validação de certificados permanecem `false`; não há backend ativo comprovado nesta auditoria. A ponte não cria conexão nem envia dados. O pacote pronto para copiar para o projeto vinculado à planilha está em [`apps-script/README.md`](apps-script/README.md). Ele cria as abas para cursos, progresso, FAQ, perguntas em revisão e certificados.

No Módulo 1 há um caminho para continuar sem cadastro e um formulário opcional que permanece desabilitado. Ele só habilita quando o site e o Apps Script estiverem ambos autorizados. O progresso exige consentimento próprio; o e-mail depende de um segundo consentimento e não é usado para lembretes ou ofertas. O registro usa um identificador e uma chave privada, que o aluno pode baixar para restaurar os dados em outro dispositivo. O site permite apagar o progresso remoto, os certificados associados e o progresso local deste navegador. Sem a chave, não há recuperação por e-mail.

O pacote do Apps Script mantém `BACKEND_ENABLED`, `FAQ_ENABLED` e `CERTIFICATE_VALIDATION_ENABLED` desligados por padrão. A chave Gemini é lida de `GEMINI_API_KEY` nas Script Properties. `instalarGatilhoRevisaoFAQ()` cria a rotina instalável que revisa perguntas novas a cada 15 minutos, depois da configuração e autorização do proprietário. Notas e lembretes não são gravados nesta etapa. Só ative cada recurso após confirmar o domínio e testar cadastro, salvamento, leitura, exclusão, FAQ e consulta do certificado.

## Conteúdo e referências

As referências sobre inteligência emocional, desenvolvimento de equipes, mudança organizacional, curva de mudança e comunicação não verbal estão reunidas em `cursos/lideranca/referencias.html`. Os modelos são tratados como lentes didáticas e não como diagnósticos, estágios universais ou regras de previsão. A autoavaliação inspirada no vocabulário DISC foi criada para o curso e não passou por validação psicométrica.


## Curso 3 — Governança e Carreira

O curso **Governança e Carreira** está no catálogo e mantém acesso gratuito, sem cadastro, e-mail ou pagamento. Seu progresso e respostas ficam apenas no navegador até configuração posterior do Apps Script. As Script Properties continuam com `BACKEND_ENABLED=false`, `FAQ_ENABLED=false` e `CERTIFICATE_VALIDATION_ENABLED=false`. O certificado disponível nesta versão é local, não recebe número de registro e não pode ser consultado externamente. A emissão central depende de configuração e teste reais da planilha.

Os dois links institucionais de governança estão na página do curso: Código do IBGC (6ª edição, 2023) e Princípios G20/OCDE de 2023. A aula diferencia referências voluntárias de leis e regras aplicáveis.
