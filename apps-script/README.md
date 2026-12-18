# Setup do Apps Script EU⁺ Executivo

Este pacote prepara a planilha compartilhada, o salvamento opcional de progresso, os certificados numerados e o FAQ com Gemini. Os controles começam desligados. Não publique nem ative a sincronização antes de confirmar o domínio e testar o fluxo completo.

## Arquivos incluídos

- `Setup.gs`: cria as abas e cabeçalhos sem apagar dados existentes.
- `Backend.gs`: ponte web, progresso, exclusão de dados, emissão de número e consulta de certificado.
- `FAQ.gs`: procura respostas aprovadas, consulta a Gemini quando não encontra uma resposta próxima e processa a revisão automática.
- `Bridge.html`: ponte entre o site estático e as funções do Apps Script.
- `appsscript.json`: fuso de São Paulo e permissões necessárias.

A chave Gemini fica somente nas Script Properties. O código consulta `GEMINI_API_KEY`; não cole a chave nos arquivos `.gs`, no site ou em mensagens.

## Instalar os arquivos no projeto existente

1. Abra a planilha que já está vinculada ao projeto Apps Script. No computador, acesse **Extensões → Apps Script**.
2. No editor, crie três arquivos do tipo **Script** chamados `Setup`, `Backend` e `FAQ`. Copie o conteúdo dos arquivos `.gs` de mesmo nome deste pacote para eles.
3. Crie um arquivo do tipo **HTML** chamado `Bridge` e copie o conteúdo de `Bridge.html`.
4. Para instalar o manifesto, abra **Configurações do projeto**, ative a opção de exibir o arquivo `appsscript.json` e substitua o conteúdo pelo manifesto deste pacote.
5. No menu de funções, selecione `setupBase` e clique em **Executar**. Na primeira execução, o Google pedirá autorização. A função cria as abas `Cursos`, `Progresso`, `FAQ`, `PerguntasFAQ` e `Certificados`. Se uma aba já tiver cabeçalhos diferentes, a função interrompe sem apagar o conteúdo.

O setup cadastra **Liderança** (`lideranca-executiva-001`, oito módulos, avaliações `disc`/`diagnostico`) e **Governança e Carreira** (`governanca-carreira-003`, sete módulos, avaliações `auto1`/`auto2`) nas mesmas abas. Essa configuração apenas prepara o servidor; os controles continuam desligados e a emissão central de Governança e Carreira ainda exige teste real.

## Propriedades protegidas

No Apps Script, abra **Configurações do projeto → Propriedades do script**. Confira a chave Gemini existente e acrescente as propriedades abaixo. Não substitua a chave se ela já estiver configurada.

| Propriedade | Valor sugerido | Uso |
| --- | --- | --- |
| `GEMINI_API_KEY` | A chave que você já cadastrou | Segredo da API Gemini; mantenha somente nas propriedades do script. |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Modelo usado pelo FAQ; pode ser alterado aqui sem editar o site. |
| `GEMINI_DAILY_LIMIT` | `30` | Limite diário interno para chamadas de resposta e revisão. |
| `ALLOWED_SITE_ORIGINS` | `https://formacaoexecutiva.eumaisempresa.com.br,https://eumaisempresa.github.io` | Origens autorizadas, separadas por vírgula. Confirme cada origem no GitHub Pages antes de ativar. |
| `BACKEND_ENABLED` | `false` | Salvamento, leitura e exclusão de progresso. |
| `FAQ_ENABLED` | `false` | Atendimento e revisão com Gemini. |
| `CERTIFICATE_VALIDATION_ENABLED` | `false` | Emissão e consulta pública de números. |

`SPREADSHEET_ID` será salvo automaticamente por `setupBase`. As propriedades de ativação são mantidas em `false` durante a instalação. Se o domínio personalizado ainda não estiver associado ao GitHub Pages, não o coloque na lista como se já estivesse pronto; aguarde a configuração final.

## FAQ e revisão automática

A API oficial atual usa `POST /v1beta/models/{model}:generateContent` e aceita a chave no cabeçalho `x-goog-api-key`. A documentação Gemini mantém a lista de modelos e versões disponível em [Modelos Gemini](https://ai.google.dev/gemini-api/docs/models) e a referência REST em [Generate content](https://ai.google.dev/api/generate-content). O Apps Script faz a chamada com `UrlFetchApp`.

Quando o visitante envia uma pergunta, o sistema procura primeiro respostas aprovadas na aba `FAQ`. Se não encontrar uma resposta próxima, a Gemini prepara uma resposta curta, limitada aos assuntos do curso, e registra a pergunta sem e-mail nem identificador do visitante na aba `PerguntasFAQ`. O revisor automático analisa esse rascunho. Respostas aprovadas entram na base padrão; perguntas fora do curso ou com baixa confiança ficam marcadas para revisão manual.

Para criar a rotina, selecione e execute uma única vez `instalarGatilhoRevisaoFAQ`. O Google pedirá autorização para criar um gatilho de tempo. Ele roda aproximadamente a cada 15 minutos e revisa até cinco itens por execução. Os gatilhos instaláveis são executados na conta de quem os criou; o Google pode variar levemente o horário da execução, conforme a [documentação de gatilhos instaláveis](https://developers.google.com/apps-script/guides/triggers/installable).

A chave já estar cadastrada não ativa o FAQ por si só. Primeiro confirme que a planilha e as permissões estão corretas. Só depois do teste do serviço e da implantação você poderá alterar `FAQ_ENABLED` para `true`. Se a API exceder o limite interno diário, as perguntas ficam aguardando a próxima execução.

## Progresso, e-mail e exclusão

O site mantém a navegação sem cadastro como padrão. O painel do Módulo 1 habilita o salvamento somente quando `syncEnabled` estiver ativo no site e `BACKEND_ENABLED` estiver ativo nas Script Properties. O progresso remoto guarda os módulos concluídos e os dois marcadores de autoavaliação; não armazena respostas brutas, anotações ou lembretes nesta etapa.

O envio do progresso exige consentimento próprio. O e-mail só é gravado quando houver consentimento separado para incluí-lo. O formulário não promete nem envia lembretes ou ofertas. Uma chave de acesso individual é armazenada como hash na planilha, não em texto aberto. O site oferece um arquivo de recuperação da chave e um campo para restaurar os dados em outro dispositivo ou domínio. Sem essa chave, não há recuperação por e-mail.

A função `deleteMyData` apaga o registro de progresso e os certificados associados ao mesmo registro. O botão de exclusão aparece para quem tem um registro local de sincronização e pede confirmação antes de apagar. A sincronização permanece desligada até terminar a configuração do domínio e os testes do web app.

## Numeração e validação dos certificados

O servidor emite um número no padrão `EU-LID-AAAA-000001` para Liderança e `EU-GOV-AAAA-000001` para Governança e Carreira, em que o ano e o contador são atribuídos no servidor com bloqueio contra duplicidade. A aba `Certificados` mantém o nome completo para a administração, um nome mascarado para consulta pública, o curso, o registro associado e as datas. A busca pública retorna somente o número, o nome mascarado, o curso e a data de conclusão.

O certificado local de Governança e Carreira continua sem número verificável. A integração multi-curso foi preparada no código, mas não testada na planilha nem na implantação; portanto, não habilite emissão ou validação central. A base do servidor só poderá emitir quando houver progresso salvo. Como o curso é estático e os quizzes são respondidos no navegador, o progresso recebido ainda pode ser falsificado por alguém com conhecimento técnico. A consulta comprova que um registro foi emitido e continua ativo; ela não prova que a execução do curso foi fiscalizada. Para exigir prova forte, a correção dos quizzes precisa ser validada no servidor.

## Implantação e ativação posterior

A implantação atual do site continua com `syncEnabled: false`, `certificateValidationEnabled: false` e `shareAssessmentAnswers: false`. Não altere esses valores durante a preparação. Depois de configurar o domínio, testar os caminhos, verificar a política de privacidade e testar leitura e exclusão, publique o web app como **Executar como: eu** e limite o acesso às pessoas que usam o site. Em seguida, habilite um recurso de cada vez e verifique a implantação publicada.

A documentação oficial do Apps Script descreve as chamadas HTTP em [`UrlFetchApp`](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app), as propriedades em [`PropertiesService`](https://developers.google.com/apps-script/guides/properties) e os gatilhos em [Installable Triggers](https://developers.google.com/apps-script/guides/triggers/installable).


## Diagnóstico do domínio e do acesso ao Apps Script

O CNAME e o GitHub Pages apenas fazem o domínio abrir o site estático. Eles não copiam os arquivos `.gs`, não implantam o Apps Script e não alteram as Script Properties. Por isso, o site pode funcionar normalmente enquanto o salvamento remoto continua desligado.

Para visitantes sem conta Google, o web app precisa abrir a URL `/exec` sem redirecionar para uma tela de login. No Apps Script, publique uma implantação do tipo **App da Web**, executada como o proprietário, com acesso **Qualquer pessoa** (sem exigir login), se essa opção estiver disponível para sua conta. Se o Google Workspace não oferecer acesso anônimo, não ative o salvamento: será necessário ajustar a política da conta ou escolher outra ponte. A página da ponte só aceita mensagens das origens listadas em `ALLOWED_SITE_ORIGINS`; inclua `https://formacaoexecutiva.eumaisempresa.com.br` sem barra final depois de confirmar o domínio.

Um redirecionamento de `/exec` para `accounts.google.com` significa que a implantação atual ainda exige login ou não está publicada para acesso anônimo. Não é prova de falha do DNS do site. Antes de ativar o serviço, confirme a instalação dos arquivos, a planilha e as propriedades protegidas; teste a ponte sem login e, numa configuração controlada, salvar, restaurar com a chave e excluir um registro. Mantenha `BACKEND_ENABLED=false` e `syncEnabled: false` no site até concluir essas verificações; não cole segredos no HTML, JavaScript público ou repositório.
