from __future__ import annotations

import json
import re
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT / "cursos" / "negociacao-comunicacao-executiva"
SOURCE = COURSE / "conteudo.md"

TARGET_POSITIONS = {
    1: ["a", "c", "d", "b", "a"],
    2: ["b", "c", "d", "a", "b"],
    3: ["c", "d", "a", "b", "c"],
    4: ["d", "a", "b", "c", "d"],
    5: ["a", "b", "c", "d", "a"],
    6: ["b", "c", "d", "a", "b"],
    7: ["c", "d", "a", "b", "c"],
}

FEEDBACK = {
    1: [
        "A ZOPA é o intervalo entre os limites de reserva compatíveis dos dois lados.",
        "BATNA é a melhor alternativa disponível caso não haja acordo.",
        "A alternativa de R$ 90 eleva o piso efetivo do fornecedor e reduz a faixa possível.",
        "Posição é o pedido explícito; interesse é a necessidade ou o motivo por trás dele.",
        "Investigar interesses permite criar valor antes de decidir como dividi-lo.",
    ],
    2: [
        "A preparação combina meta, limite de saída e alternativa fora do acordo.",
        "Preço de reserva é o pior acordo que a pessoa aceita antes de sair.",
        "Concessões devem ser condicionais e trocadas por contrapartidas relevantes.",
        "O volume de equilíbrio mantém a margem total de referência dividida pela nova margem unitária.",
        "O mapa de interesses revela moedas de troca de valor diferente para cada lado.",
    ],
    3: [
        "Perguntas abertas convidam a explicar contexto, motivos e interesses.",
        "A primeira oferta pode ancorar a faixa; dados ajudam a fundamentá-la.",
        "Concessões menores sinalizam que o limite está mais próximo.",
        "A forma condicional explicita o que cada lado entrega em troca.",
        "Concessão sem contrapartida pode criar precedente e reduzir o valor da troca.",
    ],
    4: [
        "Prazo maior financia o cliente e tem custo financeiro para quem vende.",
        "A fórmula usa a receita financiada, a taxa mensal e o período adicional, em meses.",
        "Pacotes combinam variáveis que podem ter valores diferentes para cada lado.",
        "Perguntar o motivo permite comparar prazo com outras soluções de fluxo de caixa.",
        "Opções precificadas tornam explícito o custo de cada condição e preservam escolha.",
    ],
    5: [
        "Abrir com recomendação ou pedido ajuda o leitor a identificar a decisão necessária.",
        "Dois minutos a 200 palavras por minuto correspondem a 400 palavras, como hipótese de planejamento.",
        "Poucos argumentos agrupados facilitam leitura e lembrança.",
        "Pedido e prazo claros tornam a próxima ação inequívoca.",
        "Detalhes que não alteram a decisão podem ir para anexo ou ser removidos.",
    ],
    6: [
        "A primeira frase deve informar a decisão que se pede à diretoria.",
        "Antecipar perguntas difíceis permite preparar respostas com dados e premissas.",
        "O custo considera pessoas, custo médio por hora e duração total.",
        "Pauta útil define objetivo, decisão, participantes, tempo e responsáveis.",
        "Separar fatos de opiniões e combinar critérios reduz desacordo improdutivo.",
    ],
    7: [
        "Fato observável, impacto, posição, pedido e escuta estruturam a conversa.",
        "SBI significa Situação, Comportamento e Impacto; evita julgar o caráter.",
        "Dados e alternativa, no canal adequado, ajudam a discordar sem personalizar.",
        "O adiamento mantém perdas e pode tornar a conversa mais difícil.",
        "Próximo passo, responsável, prazo e revisão tornam o acordo verificável.",
    ],
}

CASE_FIELDS = {
    1: [
        {"label": "1. Amplitude inicial da ZOPA por unidade (R$)", "value": 20, "tolerance": 0.01},
        {"label": "2. Excedente inicial (R$)", "value": 200000, "tolerance": 1},
        {"label": "3. Amplitude efetiva após a BATNA do fornecedor (R$ por unidade)", "value": 10, "tolerance": 0.01},
        {"label": "4. Excedente efetivo (R$)", "value": 100000, "tolerance": 1},
        {"label": "5. Preço no ponto médio da faixa efetiva (R$)", "value": 95, "tolerance": 0.01},
        {"label": "6a. Ganho do comprador em relação à sua alternativa (R$)", "value": 50000, "tolerance": 1},
        {"label": "6b. Ganho do fornecedor em relação à BATNA (R$)", "value": 50000, "tolerance": 1},
    ],
    2: [
        {"label": "1. Margem total mensal atual (R$)", "value": 150000, "tolerance": 1},
        {"label": "2a. Nova margem unitária com 5% de desconto (R$)", "value": 25, "tolerance": 0.01},
        {"label": "2b. Nova margem total com 5% de desconto (R$)", "value": 125000, "tolerance": 1},
        {"label": "3. Volume de equilíbrio com 5% de desconto (unidades)", "value": 6000, "tolerance": 1},
        {"label": "4a. Volume de equilíbrio com 8% de desconto (unidades)", "value": 6818, "tolerance": 1},
        {"label": "4b. Aumento de volume necessário com 8% (porcentagem)", "value": 36.4, "tolerance": 0.1},
    ],
    3: [
        {"label": "1. Margem total da Opção A (R$)", "value": 162000, "tolerance": 1},
        {"label": "2. Margem total da Opção B (R$)", "value": 120000, "tolerance": 1},
        {"label": "3. Diferença a favor da opção de maior margem (R$)", "value": 42000, "tolerance": 1},
        {"label": "4. Variação da Opção A em relação à base (R$)", "value": 12000, "tolerance": 1},
    ],
    4: [
        {"label": "1. Custo do prazo extra no mês (R$)", "value": 10000, "tolerance": 1},
        {"label": "2. Desconto equivalente (porcentagem)", "value": 2, "tolerance": 0.01},
        {"label": "3. Margem após custo financeiro (R$)", "value": 140000, "tolerance": 1},
        {"label": "4. Margem percentual após custo (porcentagem)", "value": 28, "tolerance": 0.01},
        {"label": "5. Preço unitário que neutraliza o custo (R$)", "value": 102.04, "tolerance": 0.02},
    ],
    5: [
        {"label": "1. Tempo atual de leitura (minutos)", "value": 4.5, "tolerance": 0.01},
        {"label": "2. Limite de palavras para 2 minutos", "value": 400, "tolerance": 1},
        {"label": "3. Redução necessária (porcentagem)", "value": 55.6, "tolerance": 0.1},
        {"label": "4. Tempo coletivo atual para 10 leitores (minutos)", "value": 45, "tolerance": 0.01},
        {"label": "5. Economia coletiva (minutos)", "value": 25, "tolerance": 0.01},
    ],
    6: [
        {"label": "1. Custo por minuto da reunião (R$)", "value": 26.67, "tolerance": 0.05},
        {"label": "2. Custo da reunião de 1,5 hora (R$)", "value": 2400, "tolerance": 1},
        {"label": "3. Custo da reunião de 1 hora (R$)", "value": 1600, "tolerance": 1},
        {"label": "4. Economia por reunião (R$)", "value": 800, "tolerance": 1},
        {"label": "5. Economia anual em 24 reuniões (R$)", "value": 19200, "tolerance": 1},
    ],
    7: [
        {"label": "1. Gap mensal de margem a 60% da meta (R$)", "value": 20000, "tolerance": 1},
        {"label": "2. Gap acumulado nos três meses de adiamento (R$)", "value": 60000, "tolerance": 1},
        {"label": "3. Gap anual se nada mudar (R$)", "value": 240000, "tolerance": 1},
        {"label": "4. Gap no ano com melhora a 80% após o mês 3 (R$)", "value": 150000, "tolerance": 1},
        {"label": "5. Diferença estimada no cenário (R$)", "value": 90000, "tolerance": 1},
    ],
}


def replace_once(text: str, old: str, new: str) -> str:
    if old not in text:
        return text
    return text.replace(old, new, 1)


def find_module_ranges(text: str):
    headings = list(re.finditer(r"(?m)^# Módulo (\d+) — (.+)$", text))
    auto = re.search(r"(?m)^# Autoavaliação\s*$", text)
    for index, match in enumerate(headings):
        end = headings[index + 1].start() if index + 1 < len(headings) else (auto.start() if auto else len(text))
        yield int(match.group(1)), match.group(2).strip(), match.start(), match.end(), end


def parse_quiz(quiz_text: str):
    key_match = re.search(r"(?ms)^### Gabarito\s*\n(.*?)(?=^## Estudo de caso)", quiz_text)
    if not key_match:
        raise ValueError("Gabarito de quiz não encontrado")
    key_text = key_match.group(1).strip()
    answer_keys = {int(n): (letter, explanation or "") for n, letter, explanation in re.findall(r"(\d+)-([a-d])(?:\s*\(([^)]*)\))?\.?", key_text)}
    questions = []
    pattern = re.compile(r"(?ms)^\*\*(\d+)\.\s*(.*?)\*\*\s*\n((?:[a-d]\)\s*[^\n]*\n?){4})")
    for match in pattern.finditer(quiz_text[:key_match.start()]):
        number = int(match.group(1))
        options = {letter: value.strip() for letter, value in re.findall(r"(?m)^([a-d])\)\s*(.+)$", match.group(3))}
        if set(options) != set("abcd"):
            raise ValueError(f"Questão {number}: quatro alternativas a–d não foram encontradas")
        if number not in answer_keys:
            raise ValueError(f"Questão {number}: resposta correta não está no gabarito")
        questions.append({"number": number, "prompt": match.group(2).strip(), "options": options, "correct": answer_keys[number][0]})
    if len(questions) != 5:
        raise ValueError(f"Quiz deveria ter cinco questões; encontrei {len(questions)}")
    return questions, key_match.start(), key_match.end()


def fix_source(text: str) -> str:
    replacements = [
        ("# Curso 7 — Negociação e Comunicação Executiva", "# Curso 7 — Negociação e comunicação executiva"),
        ("Cada módulo tem objetivos, conteúdo, reflexão, quiz de 5 questões (com gabarito) e um estudo de caso com cálculo e resolução. O curso começa e termina com uma autoavaliação.", "Cada módulo tem objetivos, conteúdo, reflexão, quiz de 5 questões com feedback e um estudo de caso com cálculo. O curso inclui autoavaliações inicial e final, um Book de aplicação e uma mini-prova final."),
        ("3. Para concluir um módulo: no mínimo **3 acertos em 5** no quiz e o estudo de caso resolvido.", "3. Para concluir um módulo: no mínimo **4 acertos em 5 (80%, acima do mínimo de 70%)** no quiz e todos os itens do estudo de caso resolvidos."),
        ("5. A **conclusão do curso** exige todas as atividades: 7 módulos concluídos e as duas autoavaliações. Não há exame final.", "5. A conclusão das atividades do curso exige os 7 módulos, as duas autoavaliações, o Book preenchido e a mini-prova final aprovada. A mini-prova é a avaliação final do curso."),
        ("A **ZOPA** é a faixa de acordo possível: do menor preço que o vendedor aceita ao maior que o comprador paga. O **excedente** é a amplitude da faixa multiplicada pelo volume. A BATNA do vendedor, se melhor que o seu mínimo, estreita a faixa efetiva.", "A **ZOPA** é a faixa de acordo possível: do menor preço líquido que o vendedor aceita ao maior que o comprador paga. O **excedente** é a amplitude da faixa multiplicada pelo volume, sob as premissas do caso. A BATNA do vendedor, se melhor que seu mínimo, pode elevar o piso efetivo. Compare alternativas líquidas equivalentes e inclua custos relevantes."),
        ("**Leitura:** a alternativa do fornecedor reduziu o excedente à metade (de R$ 200.000 para R$ 100.000). Quem melhora a própria BATNA antes de negociar captura mais do excedente.", "**Leitura:** a alternativa do fornecedor reduz o excedente possível neste exemplo de R$ 200.000 para R$ 100.000. Melhorar a BATNA fortalece a opção de saída e o poder de negociação, mas não determina, por si só, a parcela do excedente que cada lado captura."),
        ("**Volume de equilíbrio** = margem total atual ÷ nova margem unitária. Mostra quanto o volume precisa subir para o desconto não reduzir a margem total.", "**Volume de equilíbrio** = margem total de referência ÷ nova margem unitária. Mostra o volume que preserva a margem total, assumindo custo, mix e demais condições constantes e nova margem unitária positiva."),
        ("**Custo do prazo extra** = receita × taxa de custo do dinheiro ao mês × (dias extras ÷ 30). Compare esse custo com o desconto equivalente em preço.", "**Custo aproximado do prazo extra** = receita financiada × taxa mensal × (dias extras ÷ 30). É uma aproximação com juros simples e exposição constante; não inclui tributos, inadimplência, capitalização nem mudanças no saldo. Compare o resultado com o desconto equivalente em preço."),
        ("| Custo do prazo extra | Receita × taxa mensal × (dias extras ÷ 30) |", "| Custo aproximado do prazo extra | Receita financiada × taxa mensal × (dias extras ÷ 30), sob juros simples e saldo constante |"),
        ("| Volume de equilíbrio de um desconto | Margem total atual ÷ nova margem unitária |", "| Volume de equilíbrio de um desconto | Margem total de referência ÷ nova margem unitária positiva, com custo e mix constantes |"),
        ("| Limite de palavras de um texto | Minutos desejados × palavras por minuto do leitor |", "| Limite estimado de palavras | Minutos desejados × taxa de leitura escolhida como hipótese, ajustada ao público |"),
        ("Um leitor executivo lê, em média, cerca de 200 palavras por minuto. Defina o tempo que você quer ocupar (por exemplo, 2 minutos) e limite o texto: 2 × 200 = 400 palavras.", "Como hipótese de planejamento — não como média universal — use 200 palavras por minuto. Defina o tempo que você quer ocupar (por exemplo, 2 minutos) e estime o limite: 2 × 200 = 400 palavras. Ajuste para o público e a complexidade."),
        ("Sem decisão esperada, é um encontro de informação, que costuma ser um e-mail.", "Sem decisão esperada, a reunião é informativa; avalie se um e-mail ou documento assíncrono atende. Reuniões continuam úteis quando debate, alinhamento ou interação agregam valor."),
        ("**Leitura:** a conversa gerou R$ 90.000 de melhora no ano, e os três meses de adiamento custaram R$ 60.000. Agir antes teria economizado mais.", "**Leitura:** sob as premissas do exemplo, o cenário com melhora após a conversa tem gap anual R$ 90.000 menor; os três primeiros meses somam R$ 60.000 de gap. A conta compara cenários e não prova que a conversa, isoladamente, causou a mudança."),
        ("**Prioridades:** os dois módulos de menor nota (nota 3 ou menos) são os que devem ser revistos primeiro.", "**Prioridades:** revise os dois módulos de menor nota; priorize os que tiverem nota 1, 2 ou 3. Se todas as notas forem 4 ou 5, escolha um módulo para aprofundar com um caso real anonimizado."),
        ("**Evolução (na autoavaliação final):** compare a soma final com a inicial. Avanço de 7 pontos ou mais é um avanço grande; confira se ele aparece nos acertos dos estudos de caso. Sem avanço, revise os módulos de nota baixa.", "**Evolução (na autoavaliação final):** compare a soma final com a inicial. Uma diferença de 7 pontos ou mais é um sinal de avanço nesta autoavaliação educativa, não uma medida validada; confira se também aparece na qualidade dos casos e das evidências. Sem avanço, revise os módulos de menor nota."),
    ]
    for old, new in replacements:
        text = replace_once(text, old, new)

    # Update thresholds and replace the standalone course certificate copy with the track-level rule.
    start = text.find("# Critérios de conclusão e certificado")
    end = text.find("# Resumo das fórmulas do curso", start)
    if start >= 0 and end > start:
        text = text[:start] + """# Critérios de conclusão e certificado

As atividades deste curso ficam concluídas quando **todas** as condições forem atendidas:

- [ ] Módulos 1 a 7 concluídos: quiz com pelo menos 4 acertos em 5 e estudo de caso resolvido em cada módulo.
- [ ] Autoavaliação inicial e autoavaliação final registradas.
- [ ] Book de aplicação completo: uma evidência por módulo, com no mínimo 80 caracteres em cada campo.
- [ ] Mini-prova final aprovada: pelo menos 7 acertos em 10 (70%), evidência aplicada com no mínimo 150 caracteres e justificativa com no mínimo 80 caracteres.

A conclusão deste curso, isoladamente, **não gera certificado**. O certificado de formação pertence à trilha EU⁺ Executivo e depende da conclusão de todas as atividades curriculares, do fluxo de emissão da frente e do consentimento explícito do participante.

---

""" + text[end:]

    if "# Book de aplicação" not in text:
        marker = "# Critérios de conclusão e certificado"
        book_text = """# Book de aplicação

Registre uma evidência prática para cada módulo. Cada resposta deve ter pelo menos **80 caracteres**, usar informações fictícias, públicas ou anonimizadas e explicar uma decisão ou aplicação. O Book pode ser preenchido e impresso/exportado em PDF. Nesta implementação, as respostas ficam apenas na sessão atual do navegador.

---

# Mini-prova final

A mini-prova contém 10 questões. A aprovação exige pelo menos **7 acertos (70%)**, uma evidência aplicada com pelo menos **150 caracteres** e uma justificativa com pelo menos **80 caracteres**. As respostas e os textos ficam apenas na sessão atual do navegador.

---

"""
        text = text.replace(marker, book_text + marker, 1)

    # Balance the correct answer positions across the 35 module questions and add an explanation to every answer.
    # The target sequence is deterministic in the Markdown; the browser shuffles choices per session.
    ranges = list(find_module_ranges(text))
    for n, title, start, heading_end, end in reversed(ranges):
        body = text[heading_end:end]
        quiz_match = re.search(r"(?ms)^## Quiz\s*\n(.*?)(?=^## Estudo de caso com cálculo)", body)
        if not quiz_match:
            continue
        old_quiz = quiz_match.group(1)
        questions, key_start, key_end = parse_quiz("## Quiz\n" + old_quiz + "## Estudo de caso com cálculo\n")
        rebuilt = []
        new_questions = []
        key_entries = []
        for q_index, q in enumerate(questions):
            target = TARGET_POSITIONS[n][q_index]
            original_correct = q["correct"]
            correct_text = q["options"][original_correct]
            wrong = [q["options"][letter] for letter in "abcd" if letter != original_correct]
            rotate = (q_index + n) % len(wrong)
            wrong = wrong[rotate:] + wrong[:rotate]
            new_options = {}
            wi = 0
            for letter in "abcd":
                if letter == target:
                    new_options[letter] = correct_text
                else:
                    new_options[letter] = wrong[wi]
                    wi += 1
            q["options"] = new_options
            q["correct"] = target
            q["feedback"] = FEEDBACK[n][q_index]
            new_questions.append(q)
            rebuilt.append(f"**{q['number']}. {q['prompt']}**\n" + "\n".join(f"{letter}) {new_options[letter]}" for letter in "abcd"))
            key_entries.append(f"{q['number']}-{target} ({q['feedback']})")
        new_quiz = "\n\n".join(rebuilt) + "\n\n### Gabarito\n" + ". ".join(key_entries) + ".\n\n"
        body = body[:quiz_match.start(1)] + new_quiz + body[quiz_match.end(1):]
        text = text[:heading_end] + body + text[end:]
    return text


def parse_module_quiz(body: str, n: int):
    quiz_match = re.search(r"(?ms)^## Quiz\s*\n(.*?)(?=^## Estudo de caso com cálculo)", body)
    if not quiz_match:
        raise ValueError(f"Módulo {n}: quiz ausente")
    questions, _, _ = parse_quiz("## Quiz\n" + quiz_match.group(1) + "## Estudo de caso com cálculo\n")
    for index, q in enumerate(questions):
        q["correctIndex"] = "abcd".index(q["correct"])
        q["feedback"] = FEEDBACK[n][index]
        q["options"] = [q["options"][letter] for letter in "abcd"]
        del q["correct"]
        del q["number"]
    return questions


def html(md_text: str) -> str:
    return markdown.markdown(md_text.strip(), extensions=["extra", "tables", "sane_lists"])


def common_footer() -> str:
    return """<footer class=\"site-footer\"><p>EU⁺ · Formação aberta e gratuita.</p><nav aria-label=\"Outras frentes EU+\"><a href=\"https://www.eumaisempresa.com.br\" target=\"_blank\" rel=\"noopener noreferrer\">Ecossistema EU⁺</a><a href=\"https://trilhas.eumaisempresa.com.br/empreender/\" target=\"_blank\" rel=\"noopener noreferrer\">EU⁺ Empreender</a><a href=\"https://trilhas.eumaisempresa.com.br/negocio/\" target=\"_blank\" rel=\"noopener noreferrer\">EU⁺ Negócio</a><a href=\"https://trilhas.eumaisempresa.com.br/gestor/\" target=\"_blank\" rel=\"noopener noreferrer\">EU⁺ Gestor</a><a href=\"https://trilhas.eumaisempresa.com.br/vida/\" target=\"_blank\" rel=\"noopener noreferrer\">EU⁺ Vida</a><a href=\"https://trilhas.eumaisempresa.com.br/missao/\" target=\"_blank\" rel=\"noopener noreferrer\">EU⁺ Missão</a></nav><p><a href=\"https://ails.eumaisempresa.com.br/privacidade/\" target=\"_blank\" rel=\"noopener noreferrer\">Política de privacidade AILs</a></p></footer>"""


def build_pages(text: str) -> None:
    ranges = list(find_module_ranges(text))
    modules = []
    for n, title, start, heading_end, end in ranges:
        body = text[heading_end:end].strip()
        body = re.sub(r"(?m)^---\s*$", "", body).strip()
        quiz_match = re.search(r"(?ms)^## Quiz\s*\n(.*?)(?=^## Estudo de caso com cálculo)", body)
        case_match = re.search(r"(?ms)^## Estudo de caso com cálculo\s*\n(.*?)(?=^### Resolução\s*$)", body)
        solution_match = re.search(r"(?ms)^### Resolução\s*\n(.*?)(?=\n---\s*$|\Z)", body)
        if not quiz_match or not case_match or not solution_match:
            raise ValueError(f"Módulo {n}: conteúdo, quiz, caso ou resolução ausente")
        lesson_source = body[:quiz_match.start()].strip()
        quiz = parse_module_quiz(body, n)
        case_text = case_match.group(1).strip().replace("**Perguntas:**\n", "**Perguntas:**\n\n")
        case_source = case_text
        solution_source = "### Resolução\n" + solution_match.group(1).strip()
        modules.append({
            "n": n,
            "title": title,
            "lessonHtml": html(lesson_source),
            "caseHtml": html(case_source),
            "solutionHtml": html(solution_source),
            "quiz": quiz,
            "case": {"fields": CASE_FIELDS[n]},
        })

    data = {"courseId": "curso-07", "slug": "negociacao-comunicacao-executiva", "title": "Negociação e comunicação executiva", "modules": modules}
    (COURSE / "curso-data.js").write_text("window.EUExecCourseData = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")

    for module in modules:
        n = module["n"]
        title = module["title"]
        previous = f'<a class="btn secondary" href="modulo{n-1}.html">← Módulo anterior</a>' if n > 1 else '<a class="btn secondary" href="../autoavaliacao.html">Autoavaliação inicial</a>'
        next_link = f'<a class="btn" href="modulo{n+1}.html">Próximo módulo →</a>' if n < 7 else '<a class="btn" href="../autoavaliacao.html#final">Autoavaliação final →</a>'
        page = f"""<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Módulo {n} do curso Negociação e comunicação executiva — EU⁺ Executivo.">
  <title>Módulo {n} — {title} | EU⁺ Executivo</title>
  <link rel="stylesheet" href="../curso.css">
</head>
<body>
<header><b>EU⁺ EXECUTIVO</b><a href="../index.html">← Curso 7</a></header>
<main>
  <p class="tag">CURSO 7 · MÓDULO {n} DE 7</p>
  <h1>{title}</h1>
  <p class="muted">Tempo estimado: cerca de 65 minutos, incluindo leitura, reflexão, quiz e estudo de caso.</p>
  <section class="lesson-content">{module['lessonHtml']}</section>
  <section class="panel" aria-labelledby="quiz-title">
    <h2 id="quiz-title">Quiz do módulo</h2>
    <p>Responda às cinco questões. Para concluir, é preciso acertar pelo menos 4 de 5.</p>
    <div id="quiz"></div>
    <button type="button" id="gradeQuiz">Corrigir quiz</button>
    <p id="quizStatus" class="status" role="status" aria-live="polite"></p>
  </section>
  <section class="panel" aria-labelledby="case-title">
    <h2 id="case-title">Estudo de caso com cálculo</h2>
    <div id="casePrompt">{module['caseHtml']}</div>
    <p>Mostre o método no seu rascunho; digite os resultados abaixo. Valores financeiros aceitam vírgula ou ponto decimal.</p>
    <div id="caseFields"></div>
    <button type="button" id="checkCase">Conferir cálculos</button>
    <p id="caseStatus" class="status" role="status" aria-live="polite"></p>
  </section>
  <section id="solution" class="panel" hidden aria-labelledby="solution-title">
    <h2 id="solution-title">Resolução do caso</h2>
    <div>{module['solutionHtml']}</div>
  </section>
  <section class="panel completion">
    <h2>Conclusão do módulo</h2>
    <p id="moduleStatus" class="status">Conclua o quiz e resolva todos os itens do caso.</p>
    <button type="button" id="completeModule" disabled>Registrar módulo concluído</button>
  </section>
  <nav class="course-nav" aria-label="Navegação entre módulos">{previous}<a class="btn secondary" href="../index.html">Índice do curso</a>{next_link}</nav>
</main>
{common_footer()}
<script src="../curso-data.js"></script>
<script src="../curso.js"></script>
<script>EUExecCourse.renderModule({n});</script>
</body>
</html>
"""
        (COURSE / "modulos" / f"modulo{n}.html").write_text(page, encoding="utf-8")


def main():
    original = SOURCE.read_text(encoding="utf-8")
    fixed = fix_source(original)
    SOURCE.write_text(fixed, encoding="utf-8")
    build_pages(fixed)
    print(f"Atualizado {SOURCE.relative_to(ROOT)} e gerados 7 módulos interativos.")


if __name__ == "__main__":
    main()
