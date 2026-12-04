/* EU+ | Questionários de autorreflexão. Resultados somente locais; não são diagnósticos. */
(function () {
  'use strict';

  const perfis = {
    D: {
      nome: 'Dominância', foco: 'decisão, ritmo e desafios',
      fortalezas: 'Iniciativa, objetividade e disposição para assumir responsabilidade.',
      experimentar: 'Antes de acelerar, confirme entendimento, riscos e espaço para contribuição da equipe.'
    },
    I: {
      nome: 'Influência', foco: 'relacionamentos, comunicação e entusiasmo',
      fortalezas: 'Facilidade para mobilizar pessoas, comunicar ideias e criar conexões.',
      experimentar: 'Converta ideias em próximos passos, responsáveis e prazos; reserve espaço para escuta.'
    },
    S: {
      nome: 'Estabilidade', foco: 'cooperação, previsibilidade e apoio',
      fortalezas: 'Paciência, constância e atenção à segurança e à colaboração do grupo.',
      experimentar: 'Explicite discordâncias com respeito e pratique mudanças em etapas curtas e claras.'
    },
    C: {
      nome: 'Conformidade', foco: 'precisão, qualidade e critérios',
      fortalezas: 'Análise, cuidado com detalhes e compromisso com padrões de qualidade.',
      experimentar: 'Defina quando a informação já é suficiente para decidir e teste alternativas em pequena escala.'
    }
  };

  const perguntasDISC = [
    ['Quando começo um projeto, tendo a…', ['Definir rapidamente o resultado esperado', 'Convidar pessoas para trocar ideias', 'Combinar como vamos trabalhar em conjunto', 'Checar critérios, dados e riscos']],
    ['Em uma decisão com prazo curto, eu…', ['Escolho um caminho e assumo a decisão', 'Converso para gerar adesão', 'Busco reduzir impactos e dar previsibilidade', 'Confiro as informações essenciais']],
    ['Em uma reunião, contribuo principalmente ao…', ['Manter foco em decisão e avanço', 'Dar energia e conectar participantes', 'Garantir que as pessoas sejam ouvidas', 'Organizar fatos e critérios']],
    ['Quando surge uma mudança inesperada, eu…', ['Ajo para destravar o próximo passo', 'Ajudo a comunicar a oportunidade', 'Procuro entender o impacto nas pessoas', 'Avalio implicações e requisitos']],
    ['O que mais me ajuda a trabalhar bem é…', ['Autonomia e desafios claros', 'Interação e reconhecimento', 'Ritmo estável e cooperação', 'Padrões e expectativas precisas']],
    ['Ao receber uma tarefa, prefiro…', ['Objetivo, prazo e liberdade para executar', 'Alinhar com as pessoas envolvidas', 'Combinar etapas e apoio disponível', 'Instruções, critérios e exemplos']],
    ['Quando há um desacordo, costumo…', ['Ir diretamente ao ponto e buscar decisão', 'Abrir a conversa e aproximar as pessoas', 'Reduzir a tensão e encontrar terreno comum', 'Separar fatos, critérios e interpretações']],
    ['Sob pressão, preciso prestar atenção para não…', ['Agir rápido sem ouvir o suficiente', 'Perder foco entre muitas ideias', 'Adiar conversas difíceis', 'Esperar por certeza completa']],
    ['Quando dou feedback, valorizo…', ['Clareza sobre resultado e ação', 'Encorajamento e diálogo', 'Respeito, tempo e segurança', 'Exemplos específicos e critérios']],
    ['Para acompanhar o progresso, prefiro…', ['Marcos e entregas objetivas', 'Conversas rápidas com o grupo', 'Rotina de acompanhamento previsível', 'Indicadores consistentes e detalhados']],
    ['Em uma equipe, geralmente ajudo a…', ['Destravar decisões', 'Mobilizar e comunicar', 'Sustentar cooperação', 'Proteger qualidade e precisão']],
    ['Uma contribuição que quero ampliar é…', ['Pausar e considerar impactos', 'Priorizar e concluir', 'Defender limites e mudanças', 'Decidir com informação suficiente']]
  ];

  const competencias = [
    {
      id: 'autoconhecimento', nome: 'Autoconhecimento e autorregulação',
      perguntas: [
        'Reconheço emoções que podem influenciar minhas decisões.',
        'Consigo identificar situações que me ajudam ou me tiram do equilíbrio.',
        'Faço uma pausa antes de responder quando estou sob pressão.',
        'Peço feedback e transformo ao menos parte dele em uma ação observável.'
      ], acao: 'Escolha uma situação recorrente, registre o que a desencadeia e teste uma pausa ou resposta alternativa durante a próxima semana.'
    },
    {
      id: 'comunicacao', nome: 'Comunicação e relacionamentos',
      perguntas: [
        'Explico decisões e expectativas com linguagem adequada a quem me ouve.',
        'Escuto para compreender antes de preparar minha resposta.',
        'Confirmo entendimento quando uma mensagem é importante.',
        'Dou feedback com exemplos observáveis e respeito.'
      ], acao: 'Na próxima conversa importante, resuma o que ouviu, confirme se entendeu corretamente e combine um próximo passo.'
    },
    {
      id: 'estrategia', nome: 'Pensamento estratégico',
      perguntas: [
        'Relaciono tarefas do dia a dia a objetivos mais amplos.',
        'Considero oportunidades, riscos e pessoas afetadas antes de agir.',
        'Defino resultados observáveis e prazos para as prioridades.',
        'Reviso planos quando novas informações mudam o contexto.'
      ], acao: 'Escreva um objetivo, dois indicadores e três ações para os próximos 30 dias; marque uma revisão semanal.'
    },
    {
      id: 'pessoas', nome: 'Desenvolvimento de pessoas e equipe',
      perguntas: [
        'Delego resultados esperados, limites e autonomia com clareza.',
        'Reconheço contribuições específicas da equipe.',
        'Crio oportunidades para que outras pessoas aprendam e decidam.',
        'Trato divergências com foco no problema e em acordos concretos.'
      ], acao: 'Delegue uma tarefa com resultado, prazo, limites de decisão e um ponto de acompanhamento combinado.'
    },
    {
      id: 'resultados', nome: 'Decisão e gestão de resultados',
      perguntas: [
        'Transformo planos em ações com responsáveis e prazos.',
        'Uso poucos indicadores úteis para acompanhar progresso.',
        'Tomo decisões dentro do prazo adequado e explico meus critérios.',
        'Considero efeitos sobre pessoas e valores ao buscar resultados.'
      ], acao: 'Escolha uma prioridade, defina como saberá se avançou e agende uma revisão curta para ajustar o plano.'
    }
  ];

  let respostasDISC = {};
  let respostasCompetencias = {};

  function setVisivel(id, visivel) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.hidden = !visivel;
  }

  function renderizarDISC() {
    const lista = document.getElementById('listaPerguntasDISC');
    if (!lista) return;
    respostasDISC = {};
    lista.innerHTML = perguntasDISC.map((item, i) => `
      <fieldset class="pergunta-card">
        <legend>${i + 1}. ${item[0]}</legend>
        <div class="opcoes-resposta">
          ${item[1].map((texto, j) => `<button type="button" class="opcao-avaliacao" data-pergunta="${i}" data-perfil="${'DISC'[j]}">${texto}</button>`).join('')}
        </div>
      </fieldset>`).join('');
    lista.querySelectorAll('.opcao-avaliacao').forEach((botao) => {
      botao.addEventListener('click', () => {
        const numero = botao.dataset.pergunta;
        lista.querySelectorAll(`[data-pergunta="${numero}"]`).forEach((op) => {
          op.classList.remove('selecionada'); op.setAttribute('aria-pressed', 'false');
        });
        botao.classList.add('selecionada');
        botao.setAttribute('aria-pressed', 'true');
        respostasDISC[numero] = botao.dataset.perfil;
        const restantes = perguntasDISC.length - Object.keys(respostasDISC).length;
        const status = document.getElementById('statusPerguntasDISC');
        if (status) status.textContent = restantes ? `Faltam ${restantes} resposta(s).` : 'Todas as perguntas foram respondidas.';
        const concluir = document.getElementById('botaoResultadoDISC');
        if (concluir) concluir.disabled = restantes > 0;
      });
    });
    const status = document.getElementById('statusPerguntasDISC');
    if (status) status.textContent = `${perguntasDISC.length} perguntas. Escolha uma opção por pergunta.`;
    const concluir = document.getElementById('botaoResultadoDISC');
    if (concluir) concluir.disabled = true;
  }

  function iniciarTeste() {
    setVisivel('introducaoDISC', false);
    setVisivel('questionarioDISC', true);
    setVisivel('resultadoDISC', false);
    renderizarDISC();
    document.getElementById('questionarioDISC')?.focus();
  }

  function calcularResultado() {
    if (Object.keys(respostasDISC).length !== perguntasDISC.length) return;
    const pontos = { D: 0, I: 0, S: 0, C: 0 };
    Object.values(respostasDISC).forEach((perfil) => { pontos[perfil] += 1; });
    const total = perguntasDISC.length;
    const ordenados = Object.entries(pontos).sort((a, b) => b[1] - a[1]);
    const maior = ordenados[0][1];
    const destaques = ordenados.filter((item) => item[1] === maior).map((item) => item[0]);
    const textoDestaque = destaques.map((perfil) => perfis[perfil].nome).join(' e ');
    const principal = document.getElementById('resumoDISC');
    if (principal) principal.textContent = `Neste questionário, suas respostas deram maior destaque a ${textoDestaque.toLowerCase()}. Use isso como hipótese para refletir, não como rótulo fixo.`;
    const linhas = document.getElementById('resultadosDISC');
    if (linhas) linhas.innerHTML = ordenados.map(([perfil, valor]) => {
      const item = perfis[perfil]; const pct = Math.round(valor / total * 100);
      return `<article class="resultado-perfil"><div class="resultado-perfil-cabecalho"><strong>${item.nome}</strong><span>${valor} de ${total} escolhas (${pct}%)</span></div><div class="barra-fundo" role="img" aria-label="${item.nome}: ${pct}%"><span style="width:${pct}%"></span></div><p><strong>Foco descrito:</strong> ${item.foco}.</p><p><strong>Força possível:</strong> ${item.fortalezas}</p><p><strong>Experimento:</strong> ${item.experimentar}</p></article>`;
    }).join('');
    window.ProgressoCurso?.registrarAvaliacao('disc', { pontos });
    setVisivel('questionarioDISC', false);
    setVisivel('resultadoDISC', true);
    document.getElementById('resultadoDISC')?.focus();
  }

  function reiniciarTeste() {
    respostasDISC = {};
    setVisivel('resultadoDISC', false);
    setVisivel('questionarioDISC', false);
    setVisivel('introducaoDISC', true);
  }

  function renderizarCompetencias() {
    const container = document.getElementById('listaPerguntasDiagnostico');
    if (!container) return;
    respostasCompetencias = {};
    let numero = 0;
    container.innerHTML = competencias.map((area) => `
      <section class="area-competencia"><h3>${area.nome}</h3>
        ${area.perguntas.map((texto) => {
          numero += 1;
          return `<fieldset class="pergunta-card"><legend>${numero}. ${texto}</legend><div class="escala-opcoes" role="group" aria-label="Escala de frequência">
            ${[1,2,3,4,5].map((nota) => `<button type="button" class="opcao-nota" data-pergunta="${numero}" data-nota="${nota}" aria-pressed="false"><span>${nota}</span><small>${['Raramente','Às vezes','Com frequência','Quase sempre','Sempre'][nota - 1]}</small></button>`).join('')}
          </div></fieldset>`;
        }).join('')}
      </section>`).join('');
    container.querySelectorAll('.opcao-nota').forEach((botao) => {
      botao.addEventListener('click', () => {
        const id = botao.dataset.pergunta;
        container.querySelectorAll(`[data-pergunta="${id}"]`).forEach((op) => {
          op.classList.remove('selecionada'); op.setAttribute('aria-pressed', 'false');
        });
        botao.classList.add('selecionada'); botao.setAttribute('aria-pressed', 'true');
        respostasCompetencias[id] = Number(botao.dataset.nota);
        const total = competencias.reduce((soma, area) => soma + area.perguntas.length, 0);
        const restantes = total - Object.keys(respostasCompetencias).length;
        const status = document.getElementById('statusPerguntasDiagnostico');
        if (status) status.textContent = restantes ? `Faltam ${restantes} resposta(s).` : 'Todas as perguntas foram respondidas.';
        const concluir = document.getElementById('botaoResultadoDiagnostico');
        if (concluir) concluir.disabled = restantes > 0;
      });
    });
    const total = competencias.reduce((soma, area) => soma + area.perguntas.length, 0);
    const status = document.getElementById('statusPerguntasDiagnostico');
    if (status) status.textContent = `${total} afirmações. Marque a frequência que melhor descreve sua prática atual.`;
    const concluir = document.getElementById('botaoResultadoDiagnostico');
    if (concluir) concluir.disabled = true;
  }

  function iniciarDiagnostico() {
    setVisivel('introducaoDiagnostico', false);
    setVisivel('questionarioDiagnostico', true);
    setVisivel('resultadoDiagnostico', false);
    renderizarCompetencias();
    document.getElementById('questionarioDiagnostico')?.focus();
  }

  function calcularDiagnostico() {
    const resultados = [];
    let inicio = 1;
    competencias.forEach((area) => {
      const notas = area.perguntas.map((_, i) => respostasCompetencias[String(inicio + i)] || 0);
      const media = notas.reduce((soma, n) => soma + n, 0) / notas.length;
      const nivel = media >= 4 ? 'Prática frequente' : media >= 3 ? 'Em desenvolvimento' : 'Área de foco';
      resultados.push({ id: area.id, nome: area.nome, media: Number(media.toFixed(2)), nivel, acao: area.acao });
      inicio += area.perguntas.length;
    });
    if (resultados.some((r) => !r.media)) return;
    const relatorio = document.getElementById('relatorioDiagnostico');
    if (relatorio) relatorio.innerHTML = resultados.map((r) => {
      const pct = Math.round(r.media / 5 * 100);
      return `<article class="resultado-competencia"><div class="resultado-perfil-cabecalho"><h3>${r.nome}</h3><span>${r.media.toFixed(1)} / 5 · ${r.nivel}</span></div><div class="barra-fundo" role="img" aria-label="${r.nome}: ${pct}% da escala máxima"><span style="width:${pct}%"></span></div><p><strong>Próxima ação:</strong> ${r.acao}</p></article>`;
    }).join('');
    const mediaGeral = resultados.reduce((s, r) => s + r.media, 0) / resultados.length;
    const geral = document.getElementById('resumoDiagnostico');
    if (geral) geral.textContent = `Média de autorrelato: ${mediaGeral.toFixed(1)} de 5. As notas indicam percepção pessoal neste momento; use cada resultado para escolher uma ação pequena, não para classificar pessoas.`;
    window.ProgressoCurso?.registrarAvaliacao('diagnostico', { resultados });
    setVisivel('questionarioDiagnostico', false);
    setVisivel('resultadoDiagnostico', true);
    document.getElementById('resultadoDiagnostico')?.focus();
  }

  function reiniciarDiagnostico() {
    respostasCompetencias = {};
    setVisivel('resultadoDiagnostico', false);
    setVisivel('questionarioDiagnostico', false);
    setVisivel('introducaoDiagnostico', true);
  }

  Object.assign(window, {
    iniciarTeste, calcularResultado, reiniciarTeste,
    iniciarDiagnostico, calcularDiagnostico, reiniciarDiagnostico
  });
})();
