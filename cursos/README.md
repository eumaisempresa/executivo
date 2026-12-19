# Organização da trilha EU⁺ Executivo

## Uma pasta canônica por curso

Cada curso deve ter um slug curto e estável em minúsculas, sem acentos e separado por hífens, dentro de `cursos/`. Como o portal já se chama EU⁺ Executivo, não é necessário repetir `curso-` ou `executivo-` no nome da pasta. Exemplos: `lideranca`, `financas-estrategia` e `governanca-carreira`.

Estrutura recomendada para novos cursos:

```text
cursos/<slug>/
├── index.html
├── modulos/
├── materiais/       # quando houver
├── avaliacoes/      # quando houver
├── assets/
│   ├── css/
│   ├── js/
│   └── img/
├── certificado.html # quando houver
├── referencias.html # quando houver
└── README.md        # opcional, notas de manutenção do curso
```

O conteúdo e os assets exclusivos de um curso pertencem à sua pasta. A home do curso deve apontar para arquivos internos usando caminhos relativos; evite depender dos diretórios legados na raiz. O diretório curricular deve se chamar exatamente `modulos/`, sem acento, mesmo quando o texto em português usa “módulos”. Em mudanças de caminho, preserve as aulas e atualize links, scripts e testes sem reescrever o conteúdo pedagógico.

## Catálogo e identidade de progresso

- `index.html` na raiz é o catálogo global; `catalogo-cursos.json` determina quais cursos aparecem nele.
- Só incluir um curso no catálogo quando sua entrada estiver pronta e houver autorização para publicação.
- O campo `slug` acompanha o nome da pasta e `url` aponta para `cursos/<slug>/index.html`.
- `courseId` é uma identidade persistente para o Apps Script e o progresso remoto. Deve ser único por curso e não deve mudar quando um título ou caminho público for ajustado.
- O progresso local e remoto precisa ser separado por curso: usar uma chave de armazenamento local específica e o `courseId` correspondente no backend. A sincronização permanece desligada até configuração e testes autorizados.

## Arquivos globais e caminhos antigos

Catálogo, validação de certificados, configuração compartilhada, Apps Script e testes são do site inteiro, não de um curso específico. As pastas antigas de Liderança na raiz e `cursos/curso-executivo-lideranca/` são apenas aliases de compatibilidade para endereços já divulgados; não são fontes canônicas nem cursos adicionais e não devem receber novas aulas. A pasta `modulos/` na raiz contém somente redirecionamentos para os módulos canônicos, não conteúdo curricular. Finanças tem uma única pasta, `cursos/financas-estrategia/`; seus antigos redirecionamentos na raiz foram removidos. A fonte atual do primeiro curso é `cursos/lideranca/`.

## Entrada de novos cursos

Quando arquivos preparados em outra ferramenta chegarem, registrar o slug pretendido e o inventário recebido; preservar os originais durante a organização. Primeiro fazer a triagem estrutural (arquivos, links locais, sequência e quantidade de módulos, assets e navegação). Não reescrever nem avaliar conteúdo didático sem solicitação específica. Depois da decisão de publicação, validar a pasta, os links e os testes; somente então adicionar o curso ao catálogo e planejar seu registro próprio no Apps Script.

## Cursos desta trilha

- `lideranca/` — **Liderança**, curso canônico e publicado; o slug e os links legados permanecem estáveis.
- `financas-estrategia/` — segundo curso, mantido como recebido; ainda não promovido ao catálogo.
- `governanca-carreira/` — **Governança e Carreira**, curso distinto e publicado no catálogo; rota ativa com sete módulos.

## Curso 7 — Negociação e comunicação executiva

`negociacao-comunicacao-executiva/` é a pasta canônica do Curso 7. O arquivo `conteudo.md` conserva a fonte editável; `scripts/build_course7.py` aplica as correções curriculares aprovadas e reconstrói as sete páginas de módulo e `curso-data.js`. Instale as dependências de `requirements-dev.txt` antes do build. O catálogo mantém os cursos 8–10 apenas como títulos até haver conteúdo e autorização de publicação.
