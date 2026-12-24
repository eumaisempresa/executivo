# Curso 10 — Dados e análise para decisão

**EU⁺ Executivo · Curso 10 de 10, em um percurso de 10 cursos × 7 módulos. Acesso aberto e gratuito, sem login, código ou pagamento.**

**Carga total estimada: 14 horas.** Leitura, reflexão, sete casos, Book e mini-prova. As estimativas são de estudo e prática, não tempo obrigatório.

## Módulo 1 — Pergunta decisória e escopo da análise (1,5 h)

**Foco:** Transformar uma decisão real em uma pergunta analisável, com responsável, prazo, alternativas e critério de escolha.

### Objetivos
- Separar decisão, hipótese e métrica.
- Definir unidade de análise, período e população.
- Explicitar qual evidência mudaria a escolha.

### Da pergunta ampla à decisão

“Como melhorar a operação?” é amplo demais. Uma pergunta decisória identifica quem decidirá, entre quais alternativas, até quando e qual consequência importa. Exemplo: “Até 30 de junho, a equipe de operações deve pilotar a mudança de rota em duas unidades ou manter o processo atual, considerando pontualidade e custo?”

### Definir o que será observado

Especifique unidade (pedido, cliente, loja, semana), população, período e definição operacional do resultado. “Entrega pontual” precisa dizer qual data/hora conta e como lidar com cancelamentos, reentregas e dados ausentes.

### Hipóteses, alternativas e limites

Uma hipótese é uma explicação provisória; não é resultado observado. Registre pelo menos uma alternativa plausível e o que você ainda não sabe. Uma boa análise reduz incerteza útil, não promete certeza total.

### Reflexão e prática

Escreva uma pergunta decisória que tenha responsável, alternativas, prazo, indicador e limite principal.

### Estudo de caso

Uma operação acompanhou 1.200 pedidos no trimestre. A definição atual de pontualidade é entrega até o horário prometido. 82% chegaram no prazo. A direção avalia pilotar uma mudança de rota em duas unidades. Escreva a pergunta decisória, o indicador com numerador/denominador, o prazo e uma evidência que poderia fazer você manter o processo atual.

**Uma resolução possível:**

O baseline é 984 de 1.200 pedidos pontuais (82%), se a taxa arredondada representar exatamente esses pedidos. A pergunta deve registrar a alternativa de piloto, o processo atual, unidades, janela, responsável e critérios de resultado e custo. A comparação descrita ainda não prova que a mudança de rota causará melhora; defina comparação e condições antes de decidir.

### Quiz (mínimo 4/5)

1. O que melhor caracteriza uma pergunta decisória?
   - ✓ Responsável, alternativas, prazo e critério de escolha explícitos
   - Um tema amplo e várias métricas sem prazo
   - Uma hipótese apresentada como fato
   - Uma lista de gráficos antes de saber a decisão
   - Feedback: A pergunta precisa orientar uma escolha concreta e permitir identificar que evidência é relevante.

2. Por que definir “pontualidade” antes de calcular a taxa?
   - Para que o gráfico tenha mais casas decimais
   - ✓ Para que numerador e denominador usem a mesma regra operacional
   - Para converter correlação em causalidade
   - Para evitar registrar período e população
   - Feedback: Uma definição operacional consistente reduz ambiguidades e torna a métrica reproduzível.

3. Qual opção é hipótese, não observação?
   - 82% dos pedidos foram pontuais no trimestre
   - Foram observados 1.200 pedidos
   - ✓ A mudança de rota reduzirá atrasos porque encurtará o percurso
   - O horário prometido é o limite adotado
   - Feedback: Hipótese é explicação que ainda deve ser confrontada com dados; os outros itens são dados ou definições fornecidos.

4. O que torna um indicador interpretável?
   - Um nome atraente e cor forte
   - Somente o valor percentual
   - Uma média sem identificar população
   - ✓ Unidade, janela, definição, numerador e denominador conhecidos
   - Feedback: A métrica ganha sentido com população, período e regra de cálculo explicitados.

5. Qual limite deve ser reconhecido no caso da rota?
   - ✓ O baseline, sozinho, não prova o efeito causal da mudança
   - A taxa deve ser sempre zero
   - A quantidade de pedidos elimina toda incerteza
   - A decisão pode ignorar custo e qualidade
   - Feedback: Uma taxa antes da mudança é referência; para estimar efeito, é preciso comparação adequada e considerar explicações alternativas.

Evidência no caso: resposta escrita mínima de 80 caracteres. Quiz pendente não bloqueia o avanço; conta para elegibilidade ao certificado.

## Módulo 2 — Qualidade, governança e vieses dos dados (2 h)

**Foco:** Verificar origem, completude, duplicidade, representatividade, acesso e riscos antes de transformar registros em evidência.

### Objetivos
- Documentar fonte, coleta, período e definições.
- Distinguir erro, ausência e duplicidade.
- Reconhecer viés de seleção e aplicar minimização de dados.

### Proveniência e finalidade

Antes de analisar, anote de onde vieram os dados, quem os coletou, para qual finalidade, quando foram atualizados e como os campos foram definidos. Um conjunto grande não é automaticamente adequado à decisão.

### Qualidade não é uma nota única

Verifique validade, completude, consistência, atualidade, duplicidade e cobertura. Registre limites e regras de tratamento. Não transforme valor ausente em zero sem justificativa: ausência pode ter significado próprio.

### Representatividade e viés

Dados observados podem representar melhor algumas unidades ou pessoas que outras. Compare quem entrou e quem ficou de fora; examine lacunas por período ou segmento. Uma média do conjunto completo pode esconder justamente o grupo mais afetado.

### Governança e dados pessoais

Use apenas dados necessários à finalidade; limite acesso, retenção e compartilhamento conforme regras institucionais. Dados pessoais exigem cuidado e consulta às políticas e orientações oficiais aplicáveis. Agregação ou anonimização devem ser avaliadas de verdade, não presumidas pelo nome do arquivo.

### Reflexão e prática

Registre fonte, finalidade, cobertura, qualidade, acesso permitido e ao menos um risco de viés do conjunto que você usa.

### Estudo de caso

Uma extração contém 1.000 registros. Foram identificados 40 registros sem valor de prazo, 20 duplicados e 30 fora do período; as três categorias não se sobrepõem. A falta de prazo se concentra em uma unidade. Quantos registros permanecem após a exclusão mecânica dos três grupos? Que risco surge se você simplesmente excluir todos os registros sem prazo?

**Uma resolução possível:**

A contagem mecânica é 1.000 − 40 − 20 − 30 = 910. Mas o cálculo não resolve o viés: como a ausência se concentra numa unidade, excluir os registros pode sub-representá-la e enviesar a comparação. Investigue a origem da lacuna, reporte a cobertura por unidade e faça uma análise de sensibilidade antes de usar a amostra.

### Quiz (mínimo 4/5)

1. Um campo de prazo está ausente principalmente em uma unidade. Qual é a primeira preocupação?
   - A planilha ficará mais curta
   - ✓ A exclusão pode deixar essa unidade sub-representada
   - O valor ausente deve ser convertido em zero
   - A unidade é necessariamente menos eficiente
   - Feedback: Ausência concentrada por segmento pode alterar a composição da amostra e enviesar conclusões.

2. Como tratar valores ausentes com responsabilidade?
   - Sempre substituir por zero
   - Excluir sem registrar para simplificar
   - ✓ Investigar a causa, registrar regra e testar sensibilidade
   - Copiar o valor do registro anterior em todos os casos
   - Feedback: O tratamento depende de como e por que os valores faltam; documentar e avaliar impacto é essencial.

3. Para que serve registrar proveniência?
   - Para dar aparência oficial a qualquer planilha
   - Para dispensar validação de qualidade
   - Para provar causalidade automaticamente
   - ✓ Para saber origem, finalidade, período, definição e atualização dos dados
   - Feedback: Proveniência sustenta auditabilidade e ajuda a decidir se os dados são adequados à finalidade.

4. O que é um risco de viés de seleção?
   - ✓ Alguns grupos têm maior chance de aparecer ou permanecer nos dados
   - Todo valor tem o mesmo formato
   - Todos os dados têm datas válidas
   - A soma das linhas coincide com o total esperado
   - Feedback: Cobertura desigual pode distorcer estimativas e comparações entre grupos.

5. Qual prática é coerente com minimização de dados?
   - Coletar identificadores “para o caso de precisar”
   - ✓ Usar apenas campos necessários, com acesso e retenção controlados
   - Enviar uma base individual para toda a liderança
   - Manter cópias indefinidamente por conveniência
   - Feedback: A finalidade deve orientar quais dados são necessários e quem precisa acessá-los.

Evidência no caso: resposta escrita mínima de 80 caracteres. Quiz pendente não bloqueia o avanço; conta para elegibilidade ao certificado.

## Módulo 3 — Descrição, distribuição e incerteza (2 h)

**Foco:** Descrever padrões com medidas adequadas, observar dispersão, outliers e segmentação, sem confundir descrição com causa.

### Objetivos
- Calcular e interpretar média, mediana e proporções.
- Ler variação e distribuições além do valor médio.
- Distinguir padrão observado de explicação causal.

### Começar pela distribuição

Veja contagem, intervalo, mediana, quartis e dispersão; uma única média pode esconder concentração ou grupos distintos. A mediana é menos sensível a valores extremos, mas não substitui a compreensão do processo.

### Média e mediana contam histórias diferentes

Para 14, 16, 18, 18 e 34 devoluções semanais, a média é 20 e a mediana é 18. O valor 34 puxa a média para cima. Investigue se é erro, evento real ou período excepcional antes de excluí-lo.

### Proporções e denominadores

Uma proporção precisa do numerador e denominador: 18 casos entre 120 oportunidades = 15%. Compare populações equivalentes e relate a base, não apenas a porcentagem.

### Descrição não é causa

Uma associação temporal pode refletir sazonalidade, mudança de mix, regra de registro ou outro fator. Apresente primeiro o que foi observado e separe a explicação como hipótese.

### Reflexão e prática

Descreva uma série com uma medida central, uma medida de variação e um limite da leitura.

### Estudo de caso

As devoluções por semana foram 14, 16, 18, 18 e 34. Calcule média e mediana; descreva o que o maior valor muda na leitura e proponha uma verificação antes de tomar uma ação.

**Uma resolução possível:**

A soma é 100, então a média é 100 ÷ 5 = 20. Em ordem, o valor central é 18, a mediana. A semana com 34 puxa a média acima da mediana; isso sugere investigar o evento, a qualidade do registro e o contexto. Cinco observações não bastam para declarar tendência nem causa.

### Quiz (mínimo 4/5)

1. Para 14, 16, 18, 18 e 34, qual é a média?
   - 18
   - 16
   - ✓ 20
   - 34
   - Feedback: A soma é 100; dividida por cinco observações, resulta em média 20.

2. Na mesma série, qual medida central é 18?
   - Média
   - Amplitude
   - Proporção
   - ✓ Mediana
   - Feedback: Ordenando os cinco valores, o terceiro é 18; esse é o valor mediano.

3. Por que comparar taxas sem denominadores é arriscado?
   - ✓ Porque a mesma taxa ou contagem pode refletir bases muito diferentes
   - Porque denominadores são sempre iguais
   - Porque porcentagens não podem ser calculadas
   - Porque a taxa revela a causa por si só
   - Feedback: Informar base e período permite avaliar escala e estabilidade da estimativa.

4. Um valor extremo deve ser removido automaticamente?
   - Sim, para aproximar os dados da média
   - ✓ Não; primeiro verifique se é erro, evento real ou exceção relevante
   - Sim, qualquer valor distante é inválido
   - Não, mas deve ser ocultado do relatório
   - Feedback: A decisão de tratar ou manter um outlier depende de validade e pergunta; a justificativa deve ser registrada.

5. A taxa de atraso cai após uma campanha. O que se pode afirmar sem comparação?
   - A campanha causou a queda
   - A queda acontecerá em todas as unidades
   - ✓ A taxa caiu no período observado; a campanha pode ser uma hipótese explicativa
   - O efeito está comprovado e será permanente
   - Feedback: Uma descrição temporal não separa a campanha de sazonalidade, mix ou outras mudanças.

Evidência no caso: resposta escrita mínima de 80 caracteres. Quiz pendente não bloqueia o avanço; conta para elegibilidade ao certificado.

## Módulo 4 — Métricas, segmentação e visualização (2 h)

**Foco:** Construir métricas úteis, comparar grupos com denominadores visíveis e escolher gráficos que não induzam leitura enganosa.

### Objetivos
- Escrever a fórmula e a finalidade de uma métrica.
- Segmentar sem esconder composição e cobertura.
- Escolher escala e gráfico que preservem contexto.

### Métrica acionável

Para cada indicador registre nome, finalidade, fórmula, unidade, frequência, fonte, proprietário e limites. Métricas de resultado devem ser acompanhadas de sinais operacionais que ajudem a explicar o que mudou.

### Segmentação responsável

Compare grupos relevantes, mas mostre tamanho e composição. A diferença entre dois grupos pode refletir perfis ou períodos distintos. Faça cortes planejados e evite procurar tantos segmentos até encontrar um resultado que pareça interessante.

### Escolher uma visualização

Séries temporais ajudam a mostrar mudança; barras com início em zero apoiam comparação de magnitudes; dispersões ajudam a explorar relação entre variáveis. Rotule eixos, unidades, período, fonte e denominadores.

### Não esconda escala e incerteza

Eixos truncados podem exagerar diferenças; cores fortes ou 3D não corrigem uma definição fraca. Se os volumes forem pequenos ou os intervalos largos, diga isso ao lado do gráfico.

### Reflexão e prática

Defina uma métrica com fórmula, unidade, frequência, responsável, segmento útil e uma métrica de proteção.

### Estudo de caso

A equipe A converteu 40 de 200 contatos; a equipe B, 30 de 100. Calcule as taxas de cada equipe e a taxa conjunta. Que conclusão sobre “melhor desempenho” é segura? Que informação adicional pediria antes de comparar?

**Uma resolução possível:**

A = 40/200 = 20%; B = 30/100 = 30%; conjunto = 70/300 ≈ 23,3%. A taxa observada de B é maior, mas isso não basta para afirmar que sua equipe é melhor: volume, perfil dos contatos, período, regra de conversão e incerteza podem diferir. Compare definições e segmentos antes de atribuir mérito.

### Quiz (mínimo 4/5)

1. A equipe converteu 40 de 200 contatos. Qual é a taxa?
   - 40%
   - 5%
   - 200%
   - ✓ 20%
   - Feedback: Taxa de conversão = 40 ÷ 200 = 0,20, ou 20%.

2. Por que mostrar o denominador junto à porcentagem?
   - ✓ Para tornar visível a base e avaliar a estabilidade da comparação
   - Para aumentar a taxa
   - Para dispensar definição de período
   - Para transformar associação em efeito causal
   - Feedback: O mesmo percentual pode vir de bases pequenas ou grandes; tamanho e período ajudam a interpretar.

3. Qual gráfico costuma apoiar melhor a leitura de tendência no tempo?
   - Pizza 3D com fatias por dia
   - ✓ Série temporal com datas e unidade identificadas
   - Barras com categorias sem ordem
   - Um único número sem contexto
   - Feedback: Uma série temporal conserva a ordem do tempo e permite ver direção, variação e possíveis quebras.

4. Como comparar A (40/200) e B (30/100) com cautela?
   - Declarar B superior sem mais contexto
   - Comparar apenas os 40 e 30 resultados
   - ✓ Mostrar 20% e 30%, tamanhos das bases e verificar perfil e período
   - Esconder denominadores para simplificar
   - Feedback: Taxas e bases precisam ser acompanhadas de definições comparáveis e composição relevante.

5. O que uma métrica de proteção pode fazer?
   - Substituir todas as outras métricas
   - Garantir causalidade
   - Eliminar a necessidade de acompanhamento
   - ✓ Sinalizar dano ou troca indesejada enquanto se busca melhorar o resultado principal
   - Feedback: Guardrails ajudam a identificar se a melhora de uma métrica veio acompanhada de piora em custo, qualidade ou segurança.

Evidência no caso: resposta escrita mínima de 80 caracteres. Quiz pendente não bloqueia o avanço; conta para elegibilidade ao certificado.

## Módulo 5 — Inferência, causalidade e experimentos (2,5 h)

**Foco:** Avaliar o que os dados permitem concluir, planejar comparações e testes proporcionais ao risco, sem prometer certeza excessiva.

### Objetivos
- Separar associação, previsão e causalidade.
- Reconhecer confundimento e limites amostrais.
- Planejar experimento com hipótese, métrica e proteção.

### Que pergunta a comparação responde?

A análise descritiva resume; a previsão estima o que pode ocorrer; a inferência estima uma quantidade além dos dados observados; a pergunta causal compara resultados sob alternativas. Cada uma exige pressupostos diferentes.

### Confundimento e alocação

Se unidades escolhem sua própria alternativa, diferenças prévias podem explicar o resultado. Alocação aleatória, quando viável e ética, ajuda a equilibrar fatores conhecidos e desconhecidos em expectativa; ainda exige monitoramento e execução íntegra.

### Desenho antes da coleta

Defina hipótese, população elegível, unidade de alocação, métrica principal, guardrails, duração, regra de parada e como lidar com perdas. Evite mudar critério depois de olhar os resultados sem revelar a mudança.

### Significância prática e incerteza

Uma diferença observada não é automaticamente relevante ou estável. Considere magnitude, intervalo de incerteza, custo, risco e valor da decisão. Teste de baixo risco não justifica expor pessoas ou dados a dano evitável.

### Reflexão e prática

Desenhe um teste: hipótese, elegibilidade, unidade, métrica principal, proteção, duração e critério de parada.

### Estudo de caso

Em um teste aleatorizado, 200 unidades receberam a opção A e 200 a opção B. Converteram 20 unidades de A e 30 de B. Calcule cada taxa e a diferença em pontos percentuais. Explique o que a aleatorização ajuda a sustentar e o que ainda precisa ser verificado antes de ampliar.

**Uma resolução possível:**

A = 20/200 = 10%; B = 30/200 = 15%; diferença observada = 5 pontos percentuais. A alocação aleatória ajuda a reduzir confundimento sistemático em expectativa, se foi aplicada corretamente. Ainda verifique execução, perdas, métrica, período, incerteza, custo, guardrails e possibilidade de efeito diferente em escala; a diferença observada não garante benefício futuro.

### Quiz (mínimo 4/5)

1. O que diferencia associação de causalidade?
   - ✓ Associação descreve relação observada; causalidade exige comparação e pressupostos para atribuir efeito
   - Associação já prova causa
   - Causalidade é qualquer sequência temporal
   - Causalidade dispensa definir população
   - Feedback: Uma relação observada pode decorrer de confundimento, seleção ou acaso; atribuição causal demanda desenho e premissas.

2. Por que alocar participantes aleatoriamente, quando apropriado?
   - Para garantir que todos respondam
   - ✓ Para reduzir, em expectativa, desequilíbrios de fatores entre grupos
   - Para remover qualquer incerteza
   - Para tornar desnecessário um grupo de comparação
   - Feedback: Aleatorização ajuda a equilibrar confundidores em expectativa, mas não elimina problemas de execução, amostra ou medição.

3. A taxa passa de 10% para 15%. Qual é a diferença em pontos percentuais?
   - 5% relativo em qualquer denominador
   - 25 pontos percentuais
   - ✓ 5 pontos percentuais
   - 50 pontos percentuais
   - Feedback: 15% − 10% = 5 pontos percentuais; a variação relativa seria outra medida.

4. O que deve ser definido antes de observar resultados de um experimento?
   - Somente a cor do painel
   - Uma conclusão pronta
   - O critério que parecer melhor depois
   - ✓ Hipótese, métrica, população, duração, guardrails e regra de parada
   - Feedback: Planejamento prévio reduz decisões oportunistas e torna o resultado mais interpretável.

5. Qual é uma leitura prudente de um resultado positivo em amostra pequena?
   - ✓ Tratá-lo como sinal incerto e verificar magnitude, limites e replicabilidade
   - Ampliar sem avaliar riscos
   - Declarar que funcionará em todos os grupos
   - Ignorar custos porque a taxa subiu
   - Feedback: Efeito observado em pequena amostra pode ser instável; considere incerteza, custo, guardrails e contexto.

Evidência no caso: resposta escrita mínima de 80 caracteres. Quiz pendente não bloqueia o avanço; conta para elegibilidade ao certificado.

## Módulo 6 — Narrativa executiva e recomendação (2 h)

**Foco:** Comunicar recomendação, evidência, limites, alternativas e próximo passo em linguagem adequada a quem decide.

### Objetivos
- Estruturar uma narrativa curta para decisão.
- Separar fato, interpretação e recomendação.
- Expor limitação e pedido de ação sem esconder incerteza.

### Comece pela decisão

Abra com a escolha solicitada e o prazo. Depois mostre a evidência essencial, a interpretação, as alternativas e a ação recomendada. Evite começar com metodologia se ela não responder primeiro à pergunta executiva.

### Uma narrativa auditável

Separe o que foi medido, o que os dados sugerem e o que você recomenda. Inclua denominadores, período, fonte e limite. Mostre um caminho plausível alternativo, sobretudo quando a comparação não é causal.

### Gráficos e linguagem

Cada visual precisa de título que diga a ideia, eixos rotulados, unidades, fonte e nota sobre cobertura ou incerteza. Use palavras precisas: “observamos” não é “causamos”; “estimativa” não é “garantia”.

### Recomendação com escolha

Informe o benefício esperado, custo e risco, o que fazer agora, o que monitorar e qual informação reabriria a decisão. Uma recomendação não fica mais forte por omitir alternativas.

### Reflexão e prática

Redija uma recomendação com decisão, evidência, limite, alternativa e ação/prazo.

### Estudo de caso

Um resumo mostra cancelamento de 12/100 pedidos na região A e 18/100 na região B. A região B processa volume maior no trimestre, mas não há ajuste por tipo de pedido nem um teste controlado. Escreva um resumo executivo de até cinco frases que recomende um próximo passo sem afirmar causalidade.

**Uma resolução possível:**

Uma boa resposta diz: observamos 12% em A e 18% em B, com bases e período indicados; B apresenta taxa maior no recorte bruto. O perfil dos pedidos e outras condições ainda não foram comparados, então não se atribui causa à região. Recomenda-se validar definições, segmentar por tipo e investigar motivos, antes de mudar o processo. Defina responsável, prazo e indicador para revisão.

### Quiz (mínimo 4/5)

1. Qual ordem costuma ajudar uma audiência executiva?
   - Todos os detalhes técnicos antes da pergunta
   - ✓ Decisão solicitada, evidência, interpretação, limites e próximo passo
   - Conclusão categórica sem evidência
   - Gráficos decorativos e depois o pedido
   - Feedback: A sequência torna explícita a decisão e conecta evidência com ação e limites.

2. Como relatar uma diferença ainda não causal?
   - “A região causou o resultado”
   - “Está provado em qualquer contexto”
   - ✓ “Observamos uma taxa maior neste recorte; outras explicações ainda precisam ser avaliadas”
   - “O dado fala por si e dispensa definição”
   - Feedback: A formulação separa observação de atribuição causal e mostra o que falta.

3. O que ajuda a tornar uma visualização auditável?
   - Eixo sem rótulo e cores variadas
   - Ocultar base para reduzir ruído
   - Trocar a escala sem explicar
   - ✓ Unidade, período, fonte, definição e denominador visíveis
   - Feedback: Contexto suficiente permite conferir o que está representado e como interpretar.

4. Quando uma recomendação deve ser reaberta?
   - ✓ Quando a evidência nova ou um limite relevante mudar a decisão
   - Nunca, pois recomendação demonstra certeza
   - Quando um gráfico fica menos atraente
   - Apenas ao encerrar o ano
   - Feedback: Decisões devem ser revisáveis se pressupostos importantes mudarem ou o guardrail sinalizar dano.

5. Qual é a função de incluir uma alternativa plausível?
   - Enfraquecer a evidência de propósito
   - ✓ Mostrar que a conclusão foi confrontada com outra explicação possível
   - Substituir a análise
   - Provar que nenhuma incerteza existe
   - Feedback: Alternativas tornam o raciocínio mais transparente e indicam quais dados podem distinguir explicações.

Evidência no caso: resposta escrita mínima de 80 caracteres. Quiz pendente não bloqueia o avanço; conta para elegibilidade ao certificado.

## Módulo 7 — Implementação, monitoramento e revisão pós-decisão (2 h)

**Foco:** Transformar a recomendação em plano acompanhado, com responsáveis, métricas, marcos 30–60–90 e aprendizagem registrada.

### Objetivos
- Traduzir decisão em ações, proprietários e datas.
- Acompanhar resultado e guardrails.
- Revisar a decisão com evidência pós-implementação.

### Da recomendação à execução

Escreva quem fará o quê, até quando, com quais dependências e como saberemos que ocorreu. Separe indicador de implantação (foi executado?) de resultado (produziu o efeito?) e de proteção (o que não pode piorar?).

### 30–60–90 dias como cadência

Nos primeiros 30 dias, valide dados, responsáveis e linha de base; em 60 dias, revise o piloto e ajuste; em 90 dias, decida ampliar, adaptar ou encerrar com evidência. São marcos de gestão, não garantia de que qualquer mudança caiba nesse prazo.

### Revisão pós-decisão

Compare resultado com a linha de base e com a alternativa quando disponível. Registre o que foi previsto, o que ocorreu, o que mudou no contexto e qual pressuposto falhou. Atualize o plano e preserve uma trilha clara de decisão.

### Governança do acompanhamento

Defina proprietário, frequência, público, acesso e retenção dos dados. Escalone quando um guardrail ultrapassar limite, não apenas quando o indicador principal ficar abaixo da meta.

### Reflexão e prática

Monte um plano 30–60–90 com ações, papéis, indicadores, limites de segurança e data de revisão.

### Estudo de caso

Um processo tem 82% de entregas pontuais. A meta para 90 dias é 90%. A equipe propõe testar um novo roteiro em uma unidade. Defina um plano 30–60–90 com responsáveis por papel, resultado, métrica de proteção e regra de continuar, ajustar ou interromper.

**Uma resolução possível:**

Exemplo: 30 dias: proprietário de operações valida definição e linha de base, treina a unidade piloto e monitora pontualidade e reclamações semanais. 60 dias: equipe analítica compara a unidade com referência apropriada e investiga desvios. 90 dias: responsável executivo decide ampliar, ajustar ou encerrar. A taxa de pontualidade é resultado; reclamações, custo e segurança podem ser guardrails. Estabeleça limite e ação antes do piloto; não afirme causalidade se a comparação não a sustenta.

### Quiz (mínimo 4/5)

1. Qual indicador confirma que a implantação ocorreu?
   - Somente satisfação anual
   - Apenas resultado de longo prazo
   - ✓ Indicador de execução, como unidades treinadas ou etapa concluída
   - Um indicador de segurança isolado
   - Feedback: Execução mostra se o plano foi realizado; ela não substitui a medida do resultado.

2. Por que acompanhar um guardrail?
   - Para evitar definir a métrica principal
   - Para provar causalidade
   - Para dispensar revisão do piloto
   - ✓ Para detectar dano ou troca indesejada enquanto se busca o resultado
   - Feedback: Guardrail monitora efeitos que não podem piorar ou que exigem pausa.

3. O que deve constar na revisão pós-decisão?
   - ✓ Previsto versus observado, limites, mudanças de contexto e decisão atualizada
   - Somente o número final
   - Uma defesa da decisão a qualquer custo
   - A remoção dos dados que contradizem a previsão
   - Feedback: Revisão estruturada transforma resultado em aprendizado sem reescrever o que se sabia antes.

4. No plano 30–60–90, o que significa o marco de 60 dias?
   - Garantir que a meta foi atingida
   - ✓ Revisar evidência do piloto e ajustar o plano antes da decisão seguinte
   - Expandir automaticamente para todas as unidades
   - Encerrar monitoramento
   - Feedback: O marco organiza a revisão; não predetermina que o resultado seja positivo.

5. Quando interromper ou reabrir uma intervenção?
   - Somente quando o projeto completar 90 dias
   - Nunca, se a equipe já investiu tempo
   - ✓ Quando uma regra de parada ou guardrail previamente definido for acionado
   - Quando o resultado principal melhorar, mesmo com dano
   - Feedback: Critérios prévios de parada permitem agir diante de risco sem esperar o calendário.

Evidência no caso: resposta escrita mínima de 80 caracteres. Quiz pendente não bloqueia o avanço; conta para elegibilidade ao certificado.

# Mini-prova aplicada (10 questões; aprovação 7/10)

1. Qual elemento transforma um tema amplo em pergunta decisória?
   - ✓ Alternativas, responsável, prazo e critério de escolha
   - Uma coleção de gráficos
   - Uma previsão sem contexto
   - Um título inspirador
   - Feedback: Esses elementos conectam a análise a uma escolha que alguém precisa fazer.

2. Dados ausentes concentrados em uma unidade podem:
   - Comprovar baixo desempenho
   - ✓ Sub-representar essa unidade após exclusão e enviesar comparações
   - Ser preenchidos sempre com zero
   - Eliminar toda incerteza
   - Feedback: Ausência não aleatória pode mudar a composição dos dados.

3. Para 14, 16, 18, 18 e 34, qual é a mediana?
   - 20
   - 14
   - ✓ 18
   - 34
   - Feedback: O terceiro valor ordenado de cinco observações é 18.

4. A taxa de uma equipe é 30 conversões em 100 contatos. Qual o valor?
   - 3%
   - 100%
   - 130%
   - ✓ 30%
   - Feedback: 30 ÷ 100 = 0,30, ou 30%.

5. Qual afirmação melhor distingue observação de causalidade?
   - ✓ Uma diferença observada não prova, sozinha, que a intervenção causou a diferença
   - Um valor alto sempre prova efeito
   - Uma correlação elimina confundimento
   - Um resultado antes/depois garante causa
   - Feedback: Desenho, comparação e pressupostos são necessários para atribuição causal.

6. Uma diferença de 10% para 15% equivale a:
   - 5% em pontos percentuais
   - ✓ 5 pontos percentuais
   - 25 pontos percentuais
   - 50 pontos percentuais
   - Feedback: A subtração das taxas é 5 pontos percentuais; a variação relativa é 50%.

7. Uma visualização clara deve incluir:
   - Somente cor e título
   - Eixo sem rótulo
   - ✓ Unidade, período, fonte e denominador quando aplicável
   - Escala truncada sem nota
   - Feedback: Contexto permite verificar e interpretar a representação.

8. Uma recomendação executiva responsável inclui:
   - Conclusão sem incerteza
   - Apenas metodologia
   - Só a métrica mais favorável
   - ✓ Evidência, limite, alternativas e próximo passo
   - Feedback: Uma decisão clara pode conviver com limites explícitos e uma ação reversível.

9. Por que pré-definir métrica e regra de parada?
   - ✓ Para reduzir mudanças oportunistas e agir diante de risco
   - Para garantir resultado positivo
   - Para dispensar o monitoramento
   - Para aumentar a amostra depois de ver o resultado
   - Feedback: Definições anteriores tornam a análise interpretável e orientam proteção.

10. Na revisão pós-decisão, a equipe deve:
   - Ocultar efeitos inesperados
   - ✓ Comparar o previsto e observado, revisar pressupostos e registrar a decisão atualizada
   - Defender a escolha original sem mudança
   - Confundir entrega técnica com benefício
   - Feedback: Revisão documentada apoia aprendizagem e atualização de decisões.

Evidências: aplicação prática mínima de 150 caracteres e justificativa mínima de 80.

## Referências oficiais

- [IBGE — Princípios fundamentais das estatísticas oficiais e orientações para divulgação](https://www.ibge.gov.br/geociencias/modelos-digitais-de-superficie/modelos-digitais-de-superficie/1861-novo-portal/institucional/16150-principios-fundamentais-das-estatisticas-oficiais-orientacoes-para-divulgacoes-de-resultados-pelo-ibge.html) — Transparência de métodos, qualidade, imparcialidade e divulgação responsável.

- [Portal Brasileiro de Dados Abertos — gov.br](https://www.gov.br/governodigital/pt-br/dados-abertos) — Referência oficial para dados públicos abertos e seus princípios de acesso e reutilização.

- [ANPD/CGU — Guia de transparência e proteção de dados](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-transparencia-e-protecao-de-dados.pdf/@@display-file/file) — Apoia o cuidado com transparência, finalidade e proteção de dados pessoais.

- [OCDE — A data-driven public sector](https://www.oecd.org/en/publications/a-data-driven-public-sector_09ab162c-en.html) — Referência de governança e uso de dados na tomada de decisão do setor público.

- [Banco Mundial — Impact Evaluation in Practice](https://documents1.worldbank.org/curated/en/823791468325239704/pdf/Impact-evaluation-in-practice.pdf) — Leitura aplicada sobre avaliação de impacto, comparações e inferência causal.

- [CVM — Cursos de educação para investidores](https://conteudo.cvm.gov.br/menu/investidor/educacao/cursos.html) — Fonte oficial de educação financeira e contexto para leitura crítica de informação financeira.

## Carga estimada

Módulos: 1,5 + 2 + 2 + 2 + 2,5 + 2 + 2 = 14 horas, incluindo estudo, reflexão, caso e quiz. O Book e a mini-prova são atividades de síntese consideradas no tempo de aplicação do módulo 7; a carga é estimativa e pode variar conforme experiência e profundidade de análise.
