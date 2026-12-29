from pathlib import Path
import json
import re
import unittest
from urllib.parse import unquote, urlsplit

import html5lib

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT / "cursos" / "lideranca"
DRAFT_COURSE = ROOT / "cursos" / "governanca-carreira"
COURSE7 = ROOT / "cursos" / "negociacao-comunicacao-executiva"
COURSE9 = ROOT / "cursos" / "gestao-mudanca-cultura"
HTML_NS = "{http://www.w3.org/1999/xhtml}"


def tree(path):
    return html5lib.parse(path.read_text(encoding="utf-8"), namespaceHTMLElements=True)


def elements(root, name):
    return root.iter(HTML_NS + name)


def text_content(node):
    return " ".join(" ".join(node.itertext()).split())


class SiteIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = sorted(ROOT.rglob("*.html"))
        cls.trees = {path: tree(path) for path in cls.pages}

    def test_html_documents_have_no_parser_errors(self):
        for path in self.pages:
            parser = html5lib.HTMLParser(strict=False)
            parser.parse(path.read_text(encoding="utf-8"))
            self.assertEqual([], parser.errors, f"{path.relative_to(ROOT)}: {parser.errors[:3]}")

    def test_internal_links_and_fragments_resolve(self):
        for page, root in self.trees.items():
            ids = {node.attrib["id"] for node in root.iter() if "id" in node.attrib}
            for anchor in elements(root, "a"):
                href = anchor.attrib.get("href", "").strip()
                if not href or href.startswith(("mailto:", "tel:", "javascript:")):
                    continue
                parts = urlsplit(href)
                if parts.scheme or parts.netloc:
                    continue
                target = (page.parent / unquote(parts.path)).resolve() if parts.path else page.resolve()
                self.assertTrue(target.exists(), f"{page.relative_to(ROOT)} -> {href}")
                if parts.fragment:
                    if target == page.resolve():
                        target_ids = ids
                    else:
                        target_tree = self.trees.get(target)
                        if target_tree is None:
                            target_tree = tree(target)
                        target_ids = {node.attrib["id"] for node in target_tree.iter() if "id" in node.attrib}
                    self.assertIn(unquote(parts.fragment), target_ids, f"{page.relative_to(ROOT)} -> {href}")

    def test_local_scripts_and_stylesheets_exist(self):
        for page, root in self.trees.items():
            for tag in ("script", "link"):
                for node in elements(root, tag):
                    attr = "src" if tag == "script" else "href"
                    value = node.attrib.get(attr, "")
                    if not value or urlsplit(value).scheme or value.startswith("//"):
                        continue
                    parts = urlsplit(value)
                    resource_path = unquote(parts.path)
                    target = (ROOT / resource_path.lstrip("/") if resource_path.startswith("/") else page.parent / resource_path).resolve()
                    self.assertTrue(target.is_file(), f"{page.relative_to(ROOT)} loads missing {value}")

    def test_legacy_course_assets_are_not_kept_loose_at_repository_root(self):
        for name in ["script.js", "style.css", "avaliacoes.js"]:
            self.assertFalse((ROOT / name).exists(), f"Move course-specific asset into its course folder: {name}")

    def test_apps_script_configs_stay_disabled_and_secret_free(self):
        expected_url = 'https://script.google.com/macros/s/AKfycbzzNwsgyq0r1Yj8MDMk2NbCSnJyWNv_4_4oHzeJBrhA6XFpkqvL3bIALIfSdWobk0u6/exec'
        config_paths = [ROOT / "backend-config.js", ROOT / "cursos" / "curso-executivo-lideranca" / "backend-config.js", ROOT / "cursos" / "governanca-carreira" / "backend-config.js", COURSE / "backend-config.js"]
        for path in config_paths:
            config = path.read_text(encoding="utf-8")
            self.assertIn(expected_url, config)
            self.assertIn('syncEnabled: false', config)
            self.assertIn('EUPlusMF_PUBLIC_ENABLED = true', config)
            self.assertIn('?bridge=mf', config)
            self.assertIn('n-q7ch777iarrsgay3dkgx5tm7bsyfoo7kasvozii-0lu-script.googleusercontent.com', config)
            self.assertIn('certificateValidationEnabled: false', config)
            self.assertIn('shareAssessmentAnswers: false', config)
            self.assertNotIn('GEMINI_API_KEY', config)
        client = (ROOT / "backend-client.js").read_text(encoding="utf-8")
        self.assertIn("config.syncEnabled === true || config.certificateValidationEnabled === true", client)
        course_pages = [page for page in self.pages if COURSE in page.parents]
        for page in course_pages:
            root = self.trees[page]
            expected_path = "../backend-config.js" if page.parent != COURSE else "backend-config.js"
            scripts = [node.attrib.get("src", "") for node in elements(root, "script")]
            self.assertIn(expected_path, scripts, f"{page.relative_to(ROOT)} must load backend configuration")

    def test_catalogue_lists_the_canonical_course(self):
        catalogue = json.loads((ROOT / "catalogo-cursos.json").read_text(encoding="utf-8"))
        self.assertEqual("lideranca-executiva-001", catalogue["cursos"][0]["courseId"])
        self.assertEqual("lideranca", catalogue["cursos"][0]["slug"])
        self.assertEqual("Liderança", catalogue["cursos"][0]["titulo"])
        self.assertEqual("cursos/lideranca/index.html", catalogue["cursos"][0]["url"])
        target = ROOT / catalogue["cursos"][0]["url"]
        self.assertTrue(target.is_file())
        self.assertTrue((ROOT / "validar-certificado.html").is_file())
        self.assertIn("catalogo-cursos.json", (ROOT / "catalogo.js").read_text(encoding="utf-8"))

    def test_catalogue_uses_approved_order_and_links_all_ten_courses(self):
        catalogue = json.loads((ROOT / "catalogo-cursos.json").read_text(encoding="utf-8"))
        expected_titles = [
            "Liderança", "Finanças e Estratégia", "Governança e Carreira",
            "Operação de Vendas B2B", "Planejamento e Indicadores",
            "IA na Gestão Executiva", "Negociação e comunicação executiva",
            "Operações, compras e supply chain no varejo alimentar",
            "Gestão de mudança e cultura", "Dados e análise para decisão",
        ]
        self.assertEqual(expected_titles, [item["titulo"] for item in catalogue["cursos"]])
        self.assertEqual(10, len(catalogue["cursos"]))
        self.assertEqual({"totalCursos": 10, "totalModulos": 70, "cargaHorariaEstimada": "117h30"}, catalogue["resumoTrilha"])
        self.assertEqual(
            ["lideranca", "financas-estrategia", "governanca-carreira", "operacao-vendas-b2b", "planejamento-indicadores", "ia-gestao-executiva", "negociacao-comunicacao-executiva", "operacoes-compras-supply-chain-varejo-alimentar", "gestao-mudanca-cultura", "dados-analise-decisao"],
            [item["slug"] for item in catalogue["cursos"]],
        )
        self.assertEqual("gestao-mudanca-cultura", catalogue["cursos"][8]["slug"])
        self.assertTrue(all(item["disponivel"] and item.get("url") and item.get("descricao") and item.get("duracao") and item.get("gratuito") for item in catalogue["cursos"]))
        root_html = (ROOT / "index.html").read_text(encoding="utf-8")
        for item in catalogue["cursos"]:
            self.assertTrue((ROOT / item["url"]).is_file(), item["url"])
            self.assertIn(f'href="{item["url"]}"', root_html)
        self.assertIn("117h30", root_html)
        self.assertIn("carga horária total estimada", root_html.lower())
        governance = next(item for item in catalogue["cursos"] if item["slug"] == "governanca-carreira")
        self.assertIn("governança, sucessão", governance["descricao"].lower())
        self.assertIn("Governança e Carreira", text_content(self.trees[ROOT / governance["url"]]))

    def test_curricular_module_directories_use_unaccented_canonical_name(self):
        accented = [path for path in ROOT.rglob("*") if path.is_dir() and path.name in {"módulo", "módulos"}]
        self.assertEqual([], accented)
        planning = ROOT / "cursos" / "planejamento-indicadores"
        modules = planning / "modulos"
        self.assertTrue(modules.is_dir())
        self.assertFalse((planning / "módulos").exists())
        self.assertEqual(set(range(1, 8)), {int(path.stem.removeprefix("modulo")) for path in modules.glob("modulo*.html")})
        js = (planning / "curso.js").read_text(encoding="utf-8")
        self.assertIn('href="modulos/modulo${i+1}.html"', js)
        self.assertNotIn("módulos/", js)
        alias_readme = (ROOT / "cursos" / "curso-executivo-lideranca" / "README.md").read_text(encoding="utf-8")
        self.assertIn("compatibilidade", alias_readme.lower())
        self.assertIn("única fonte canônica", alias_readme.lower())

    def test_planning_assets_and_assessment_routes_resolve(self):
        planning = ROOT / "cursos" / "planejamento-indicadores"
        self.assertTrue((planning / "curso.css").is_file())
        self.assertTrue((planning / "curso.js").is_file())
        self.assertTrue((planning / "autoavaliação.html").is_file())
        for page in planning.rglob("*.html"):
            root = self.trees[page]
            for tag in ("a", "script", "link"):
                attr = "src" if tag == "script" else "href"
                for node in elements(root, tag):
                    value = node.attrib.get(attr, "").strip()
                    if not value or urlsplit(value).scheme or value.startswith("//"):
                        continue
                    parts = urlsplit(value)
                    target = (page.parent / unquote(parts.path)).resolve() if parts.path else page.resolve()
                    self.assertTrue(target.exists(), f"{page.relative_to(ROOT)} -> {value}")

    def test_governance_course_is_published_with_separate_local_progress(self):
        course = DRAFT_COURSE
        metadata = json.loads((course / "curso.json").read_text(encoding="utf-8"))
        self.assertEqual("governanca-carreira-003", metadata["courseId"])
        self.assertEqual("Governança e Carreira", metadata["titulo"])
        self.assertEqual(7, metadata["modulosPrevistos"])
        self.assertTrue(metadata["catalogoAtivo"])
        self.assertFalse(metadata["backendAtivo"])
        self.assertFalse(metadata["certificadoVerificavel"])
        self.assertEqual(7, len(list((course / "modulos").glob("modulo*.html"))))
        catalogue = json.loads((ROOT / "catalogo-cursos.json").read_text(encoding="utf-8"))
        item = next(c for c in catalogue["cursos"] if c.get("courseId") == metadata["courseId"])
        self.assertTrue(item["disponivel"])
        self.assertEqual("Governança e Carreira", item["titulo"])
        self.assertEqual("cursos/governanca-carreira/index.html", item["url"])
        self.assertTrue((course / "assets/css/curso.css").is_file())
        self.assertTrue((course / "assets/js/curso.js").is_file())
        js = (course / "assets/js/curso.js").read_text(encoding="utf-8")
        self.assertIn("eu-progress:'+COURSE_ID", js)
        self.assertIn("governanca-carreira-003", js)
        config = (course / "backend-config.js").read_text(encoding="utf-8")
        self.assertIn("syncEnabled: false", config)
        self.assertIn("EUPlusMF_PUBLIC_ENABLED = true", config)
        self.assertIn("certificateValidationEnabled: false", config)

    def test_governance_modules_have_confidentiality_and_practical_deliverables(self):
        for number in range(1, 8):
            path = DRAFT_COURSE / "modulos" / f"modulo{number}.html"
            root = self.trees[path]
            text = text_content(root)
            self.assertEqual(str(number), next(elements(root, "body")).attrib.get("data-modulo"))
            self.assertIn("Privacidade e confidencialidade", text)
            self.assertIn("Atividade prática", text)
            self.assertIn("assets/css/curso.css", path.read_text(encoding="utf-8"))
            self.assertIn("assets/js/curso.js", path.read_text(encoding="utf-8"))
        m2 = text_content(self.trees[DRAFT_COURSE / "modulos" / "modulo2.html"])
        self.assertIn("alta = 12–25", m2)
        self.assertIn("Quatro riscos ficam na faixa alta", m2)
        self.assertIn("R2 e R4", m2)
        self.assertIn("R5 e R6", m2)
        m4 = text_content(self.trees[DRAFT_COURSE / "modulos" / "modulo4.html"])
        self.assertNotIn("condicione a permanência", m4.lower())
        self.assertNotIn("sucessor natural", m4.lower())
        m5 = text_content(self.trees[DRAFT_COURSE / "modulos" / "modulo5.html"])
        self.assertIn("calendário de 90 dias", m5)
        m7 = text_content(self.trees[DRAFT_COURSE / "modulos" / "modulo7.html"])
        self.assertIn("dias 1–30", m7)
        self.assertIn("gatilho observável", m7)
        for number in range(1, 8):
            root = self.trees[DRAFT_COURSE / "modulos" / f"modulo{number}.html"]
            field = next(elements(root, "textarea"), None)
            self.assertIsNotNone(field, f"Módulo {number} needs a fillable practice field")
            help_id = field.attrib.get("aria-describedby")
            self.assertTrue(help_id)
            help_text = next((node for node in elements(root, "small") if node.attrib.get("id") == help_id), None)
            self.assertIsNotNone(help_text)
            self.assertIn("Ex.: ", text_content(help_text))
        self.assertIn("deleteLocal", (DRAFT_COURSE / "index.html").read_text(encoding="utf-8"))
        governance_js = (DRAFT_COURSE / "assets/js/curso.js").read_text(encoding="utf-8")
        self.assertIn("sessionStorage.removeItem(COURSE_KEY)", governance_js)
        self.assertIn("sessionStorage", governance_js)
        self.assertNotIn("localStorage", governance_js)
        self.assertIn("replace(',','.')", governance_js)

    def test_finance_course_has_one_canonical_folder_and_is_catalogued(self):
        finance = ROOT / "cursos" / "financas-estrategia"
        self.assertTrue((finance / "index.html").is_file())
        self.assertEqual(7, len(list((finance / "modulos").glob("modulo*.html"))))
        self.assertIn("../curso-executivo-lideranca/index.html", (finance / "index.html").read_text(encoding="utf-8"))
        catalogue = json.loads((ROOT / "catalogo-cursos.json").read_text(encoding="utf-8"))
        self.assertEqual("Finanças e Estratégia", catalogue["cursos"][1]["titulo"])
        self.assertEqual("12 h 20 min", catalogue["cursos"][1]["duracao"])
        self.assertEqual("cursos/financas-estrategia/index.html", catalogue["cursos"][1]["url"])
        self.assertIn("permanece como recebido", (finance / "autoavaliacao.html").read_text(encoding="utf-8"))
        certificate_text = text_content(self.trees[finance / "certificado.html"]).lower()
        self.assertIn("certificado não disponível", certificate_text)
        self.assertIn("não emite certificados", certificate_text)
        self.assertNotIn("gerar certificado", certificate_text)
        self.assertFalse((ROOT / "financas-estrategia").exists())

    def test_legacy_routes_redirect_to_canonical_course(self):
        expected = {
            ROOT / "certificado.html": "cursos/lideranca/certificado.html",
            ROOT / "concluido.html": "cursos/lideranca/concluido.html",
            ROOT / "referencias.html": "cursos/lideranca/referencias.html",
        }
        for number in range(1, 9):
            expected[ROOT / "modulos" / f"modulo{number}.html"] = f"../cursos/lideranca/modulos/modulo{number}.html"
        for name in ["perfil", "diagnostico"]:
            expected[ROOT / "avaliacoes" / f"{name}.html"] = f"../cursos/lideranca/avaliacoes/{name}.html"
        for page, target in expected.items():
            self.assertTrue(page.is_file())
            self.assertIn(target, page.read_text(encoding="utf-8"))
        self.assertTrue((ROOT / "curso-executivo-lideranca.html").is_file())
        self.assertIn("cursos/lideranca/index.html", (ROOT / "curso-executivo-lideranca.html").read_text(encoding="utf-8"))

    def test_previous_course_folder_urls_redirect_and_keep_assets(self):
        legacy = ROOT / "cursos" / "curso-executivo-lideranca"
        for page in COURSE.rglob("*.html"):
            alias = legacy / page.relative_to(COURSE)
            self.assertTrue(alias.is_file(), f"Missing legacy route for {page.relative_to(COURSE)}")
            alias_text = alias.read_text(encoding="utf-8")
            self.assertIn("window.location.replace", alias_text)
            self.assertIn("Esta página mudou de endereço", alias_text)
        for relative in ["style.css", "script.js", "avaliacoes.js", "backend-client.js", "backend-config.js", "favicon.svg"]:
            self.assertEqual((COURSE / relative).read_bytes(), (legacy / relative).read_bytes())
        for pdf in (COURSE / "materiais").glob("*.pdf"):
            self.assertEqual(pdf.read_bytes(), (legacy / "materiais" / pdf.name).read_bytes())

    def test_course_home_identifies_modules_and_assessment_requirements(self):
        home = self.trees[COURSE / "index.html"]
        content = text_content(home)
        self.assertIn("Status dos módulos", content)
        self.assertIn("Requisitos das autoavaliações", content)
        for module in range(1, 8):
            node = next((item for item in elements(home, "li") if item.attrib.get("data-status-modulo") == str(module)), None)
            self.assertIsNotNone(node, f"Module {module} needs an individual status row")
        self.assertIsNone(next((item for item in elements(home, "li") if item.attrib.get("data-status-modulo") == "8"), None))
        self.assertIn("Ética e Legado do Líder", content)
        self.assertIn("complementar opcional", content.lower())
        js = (COURSE / "script.js").read_text(encoding="utf-8")
        self.assertIn("Progresso.moduloConcluido(numero)", js)
        self.assertIn("pendenciasCertificado", js)
        self.assertIn("data-status-modulo", js)

    def test_optional_signup_popup_is_available_once_per_new_module(self):
        module = self.trees[COURSE / "modulos" / "modulo1.html"]
        text = text_content(module)
        self.assertNotIn("Esse recurso está em preparação", text)
        self.assertNotIn("opcao-salvamento", {node.attrib.get("class", "") for node in elements(module, "aside")})
        for number in range(1, 9):
            root = self.trees[COURSE / "modulos" / f"modulo{number}.html"]
            body = next(elements(root, "body"))
            if number <= 7:
                self.assertEqual(str(number), body.attrib.get("data-modulo"))
            else:
                self.assertIsNone(body.attrib.get("data-modulo"), "The optional page must not count toward course progress")
            self.assertIn("../style.css?v=popup-2026-12-10", [node.attrib.get("href") for node in elements(root, "link")])
            self.assertIn("../script.js?v=popup-2026-12-10", [node.attrib.get("src") for node in elements(root, "script")])
        js = (COURSE / "script.js").read_text(encoding="utf-8")
        self.assertIn("Cadastre-se para salvar seu andamento do curso", js)
        self.assertIn("Continuar sem cadastro", js)
        self.assertIn("document.createElement('dialog')", js)
        self.assertIn("PROMPTED_MODULES_KEY", js)
        self.assertIn("dialog.showModal()", js)
        self.assertIn("E-mail (opcional)", js)
        self.assertIn("consentimentoEmail", js)
        self.assertIn("consentimentoProgresso", js)
        self.assertIn("saveProgress", js)
        self.assertIn("getProgress", js)
        self.assertIn("deleteMyData", js)
        self.assertIn("syncEnabled === true", js)
        self.assertIn("formatarProgressoRemoto", js)
        self.assertIn("randomUUID", js)

    def test_module_eight_is_preserved_as_optional_material(self):
        module = self.trees[COURSE / "modulos" / "modulo8.html"]
        text = text_content(module)
        body = next(elements(module, "body"))
        self.assertIn("Material complementar opcional", text)
        self.assertIn("fora das 17 horas curriculares", text)
        self.assertIsNone(body.attrib.get("data-modulo"))
        self.assertIn("Imprimir / salvar esta aula", text)
        self.assertIn("Certificado não disponível nesta preparação.", text)
        self.assertNotIn("Verificar requisitos e acessar o certificado", text)
        self.assertNotIn("Salvar / Imprimir Certificado", text)
        self.assertFalse(any("certificado.html" in node.attrib.get("href", "") for node in elements(module, "a")))

    def test_each_module_has_complete_five_question_quiz(self):
        for number in range(1, 9):
            path = COURSE / "modulos" / f"modulo{number}.html"
            root = self.trees[path]
            questions = [node for node in elements(root, "div") if "pergunta-quiz" in node.attrib.get("class", "").split()]
            self.assertEqual(5, len(questions), f"{path.name}: expected five quiz questions")
            for question in questions:
                choices = [node for node in elements(question, "div") if "opcao-quiz" in node.attrib.get("class", "").split()]
                self.assertEqual(4, len(choices), f"{path.name}, {question.attrib.get('data-num')}: expected four choices")
                self.assertEqual(1, sum(node.attrib.get("data-correta") == "true" for node in choices))

    def test_course_syllabus_is_consistent(self):
        expected = [
            "Fundamentos da Liderança e Gestão", "Autoconhecimento e Inteligência Emocional",
            "Estilos de Liderança e Flexibilidade", "Pensamento Estratégico e Visão",
            "Gestão de Pessoas e Desenvolvimento de Equipes", "Comunicação Eficaz e Influência",
            "Liderando Mudanças",
        ]
        index = self.trees[COURSE / "index.html"]
        certificate = self.trees[COURSE / "certificado.html"]
        supplement = self.trees[COURSE / "modulos" / "modulo8.html"]
        for number, title in enumerate(expected, 1):
            self.assertIn(title, text_content(index))
            self.assertIn(title, text_content(self.trees[COURSE / "modulos" / f"modulo{number}.html"]))
        self.assertIn("Ética e Legado do Líder", text_content(index))
        self.assertIn("Material complementar opcional", text_content(supplement))
        certificate_text = text_content(certificate)
        self.assertIn("Certificado não disponível", certificate_text)
        self.assertIn("não emite certificados", certificate_text)
        self.assertIn("progresso fica no navegador sem consentimento de salvamento em conta", certificate_text)
        self.assertIn("17 HORAS CURRICULARES", certificate_text.upper())
        self.assertNotIn("gerarCertificado", certificate_text)

    def test_support_materials_are_integrated_and_printable(self):
        index = self.trees[COURSE / "index.html"]
        index_text = text_content(index)
        self.assertNotIn("LINK A INSERIR", index_text)
        self.assertTrue((COURSE / "materiais" / "plano-de-acao.html").is_file())
        materials = {
            "Manual prático da análise SWOT": "guia-swot",
            "Guia prático de metas SMART": "guia-smart",
            "Modelos de feedback e desempenho": "modelos-feedback",
            "Apostila de apoio do curso": "apostila-curso",
        }
        anchors = [node.attrib.get("href", "") for node in elements(index, "a")]
        for title, stem in materials.items():
            page = COURSE / "materiais" / f"{stem}.html"
            pdf = COURSE / "materiais" / f"{stem}.pdf"
            self.assertIn(title, index_text)
            self.assertTrue(page.is_file())
            self.assertTrue(pdf.is_file())
            self.assertIn(f"materiais/{stem}.html", anchors)
            self.assertIn(f"materiais/{stem}.pdf", anchors)
            material_text = text_content(self.trees[page])
            self.assertIn("Imprimir / salvar em PDF", material_text)
            self.assertIn("Salvar como PDF", material_text)

    def test_every_support_field_has_a_specific_example(self):
        materials = ["plano-de-acao", "guia-swot", "guia-smart", "modelos-feedback", "apostila-curso"]
        for stem in materials:
            path = COURSE / "materiais" / f"{stem}.html"
            root = self.trees[path]
            textareas = list(elements(root, "textarea"))
            self.assertTrue(textareas, f"{path.relative_to(ROOT)} has no fillable fields")
            for field in textareas:
                field_id = field.attrib.get("id", "")
                help_id = field.attrib.get("aria-describedby", "")
                self.assertTrue(help_id, f"{path.name}#{field_id} is missing aria-describedby")
                help_text = next((node for node in elements(root, "small") if node.attrib.get("id") == help_id), None)
                self.assertIsNotNone(help_text, f"{path.name}#{field_id} has no visible help text")
                self.assertIn("Ex.", text_content(help_text), f"{path.name}#{field_id} needs a concrete example")

    def test_apps_script_package_has_setup_faq_and_certificate_controls(self):
        setup = (ROOT / "apps-script" / "Setup.gs").read_text(encoding="utf-8")
        backend = (ROOT / "apps-script" / "Backend.gs").read_text(encoding="utf-8")
        faq = (ROOT / "apps-script" / "FAQ.gs").read_text(encoding="utf-8")
        self.assertIn("id: 'lideranca-executiva-001'", setup)
        self.assertIn("slug: 'lideranca'", setup)
        self.assertIn("governanca-carreira-003", setup)
        self.assertIn("title: 'Liderança'", setup)
        self.assertIn("title: 'Governança e Carreira'", setup)
        self.assertIn("moduleCount: 8", setup)
        self.assertIn("moduleCount: 7", setup)
        self.assertIn("props.setProperty('BACKEND_ENABLED', 'false')", setup)
        self.assertIn("props.setProperty('CERTIFICATE_VALIDATION_ENABLED', 'false')", setup)
        self.assertIn("props.setProperty('FAQ_ENABLED', 'false')", setup)
        self.assertIn("assessmentIds: ['auto1', 'auto2']", setup)
        self.assertIn("course.moduleCount", backend)
        self.assertIn("course.assessmentIds", backend)
        for sheet_name in ["Cursos", "Progresso", "FAQ", "PerguntasFAQ", "Certificados"]:
            self.assertIn(sheet_name, setup)
        for toggle in ["BACKEND_ENABLED", "FAQ_ENABLED", "CERTIFICATE_VALIDATION_ENABLED"]:
            self.assertIn(toggle, setup)
        self.assertIn("instalarGatilhoRevisaoFAQ", faq)
        self.assertIn("everyMinutes(15)", faq)
        self.assertIn("GEMINI_API_KEY", faq)
        self.assertIn("x-goog-api-key", faq)
        self.assertIn("deleteMyData", backend)
        self.assertIn("EU-", backend)
        self.assertIn("mascararNome_", backend)
        self.assertIn("ALLOWED_SITE_ORIGINS", backend)
        self.assertNotRegex(faq, r"AIza[0-9A-Za-z_-]{20,}")

    def test_module_hours_match_announced_total(self):
        hours = []
        for number in range(1, 8):
            page = (COURSE / "modulos" / f"modulo{number}.html").read_text(encoding="utf-8")
            match = re.search(r"Tempo estimado:</strong>\s*([0-9]+(?:[.,][0-9]+)?) horas", page)
            self.assertIsNotNone(match, f"Module {number} is missing its estimated duration")
            hours.append(float(match.group(1).replace(",", ".")))
        self.assertEqual(17, sum(hours))
        self.assertIn("17 horas curriculares", text_content(self.trees[COURSE / "index.html"]))
        self.assertIn("17 HORAS CURRICULARES", text_content(self.trees[COURSE / "certificado.html"]).upper())
        supplement = (COURSE / "modulos" / "modulo8.html").read_text(encoding="utf-8")
        self.assertIn("2 horas (opcional; fora das 17 horas curriculares)", supplement)

    def test_existing_executive_courses_are_open_on_direct_routes(self):
        slugs = [
            "lideranca", "financas-estrategia", "governanca-carreira",
            "operacao-vendas-b2b", "planejamento-indicadores", "ia-gestao-executiva",
        ]
        for slug in slugs:
            course = ROOT / "cursos" / slug
            self.assertTrue((course / "index.html").is_file(), slug)
            config = (course / "euplus-executivo-gate-config.js").read_text(encoding="utf-8")
            self.assertIn("enabled: false", config)
            self.assertIn("bridgeEnabled: false", config)
            self.assertIn("https://ails.eumaisempresa.com.br/privacidade/", config)
            self.assertIn("privacyPolicyVersion: '1.7'", config)
            for page in course.rglob("*.html"):
                source = page.read_text(encoding="utf-8")
                self.assertNotIn("euplus-executivo-guest-gate.js", source, page.relative_to(ROOT))
                self.assertNotIn("euplus-executivo-gate.css", source, page.relative_to(ROOT))
                self.assertNotIn("Confirme seu e-mail para continuar", source)
                self.assertNotIn("código de uso único", source)
                self.assertNotIn("passe validado vale 60 dias", source)

    def test_certificate_requests_are_blocked_without_backend_and_require_unchecked_consent(self):
        certificate_pages = [
            ROOT / "cursos" / slug / "certificado.html"
            for slug in ["lideranca", "financas-estrategia", "governanca-carreira", "operacao-vendas-b2b", "planejamento-indicadores", "ia-gestao-executiva"]
        ]
        for page in certificate_pages:
            source = page.read_text(encoding="utf-8")
            self.assertIn('id="consentimento-certificado"', source)
            self.assertIn("Li e concordo com", source)
            self.assertIn("ails.eumaisempresa.com.br/privacidade/", source)
            self.assertIn("disabled", source)
            self.assertIn("A emissão e a validação do certificado permanecem indisponíveis nesta frente", source)
        self.assertIn("certificateValidationEnabled: false", (ROOT / "backend-config.js").read_text(encoding="utf-8"))

    def test_certificate_public_query_masks_name_and_stays_disabled(self):
        source = (ROOT / "validar-certificado.html").read_text(encoding="utf-8")
        self.assertIn("somente o primeiro nome e a data de conclusão", source)
        self.assertIn("nenhum dado identificável é exibido", source)
        self.assertIn("A consulta mostra somente primeiro nome e data", source)

    def test_course7_integration_and_review_corrections(self):
        course = COURSE7
        catalogue = json.loads((ROOT / "catalogo-cursos.json").read_text(encoding="utf-8"))
        item = next(row for row in catalogue["cursos"] if row.get("courseId") == "curso-07")
        self.assertEqual("negociacao-comunicacao-executiva", item["slug"])
        self.assertTrue(item["disponivel"])
        self.assertEqual("10 h estimadas", item["duracao"])
        self.assertEqual("cursos/negociacao-comunicacao-executiva/index.html", item["url"])
        holding = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('name="robots" content="noindex, nofollow"', holding)
        self.assertNotIn("Em desenvolvimento", holding)
        self.assertIn('href="cursos/negociacao-comunicacao-executiva/index.html"', holding)
        self.assertEqual(set(range(1, 8)), {int(path.stem.removeprefix("modulo")) for path in (course / "modulos").glob("modulo*.html")})

        data_text = (course / "curso-data.js").read_text(encoding="utf-8").strip()
        self.assertTrue(data_text.startswith("window.EUExecCourseData = "))
        data = json.loads(data_text.removeprefix("window.EUExecCourseData = ").removesuffix(";"))
        self.assertEqual("curso-07", data["courseId"])
        self.assertEqual("Negociação e comunicação executiva", data["title"])
        self.assertEqual(7, len(data["modules"]))
        correct_positions = [question["correctIndex"] for module in data["modules"] for question in module["quiz"]]
        self.assertEqual(35, len(correct_positions))
        self.assertLessEqual(max(correct_positions.count(i) for i in range(4)) - min(correct_positions.count(i) for i in range(4)), 1)
        for module in data["modules"]:
            self.assertEqual(5, len(module["quiz"]))
            self.assertTrue(all(len(question["options"]) == 4 and question["feedback"].strip() for question in module["quiz"]))
            self.assertTrue(module["case"]["fields"])
            page = course / "modulos" / f"modulo{module['n']}.html"
            page_text = text_content(self.trees[page])
            self.assertIn("resultado não bloqueia o avanço", page_text)
            self.assertIn("nem é requisito para o certificado", page_text)
            self.assertNotIn("elegibilidade ao certificado", page_text)
            self.assertIn("Estudo de caso com cálculo", page_text)

        course_js = (course / "curso.js").read_text(encoding="utf-8")
        self.assertIn("sessionStorage", course_js)
        self.assertNotIn("localStorage", course_js)
        self.assertIn("score >= 4", course_js)
        self.assertIn("const complete = row.casePassed === true;", course_js)
        self.assertIn("if (row.casePassed !== true) return;", course_js)
        self.assertNotIn("row.quizPassed === true && row.casePassed === true", course_js)
        self.assertIn("randomPermutation", course_js)
        self.assertNotIn("euplus-executivo-guest-gate", course_js)
        for page in course.rglob("*.html"):
            self.assertNotIn("euplus-executivo-guest-gate", page.read_text(encoding="utf-8"))
            self.assertNotIn('href="certificado.html"', page.read_text(encoding="utf-8"))

        book = (course / "book.html").read_text(encoding="utf-8")
        self.assertEqual(7, len(re.findall(r'<textarea[^>]+minlength="80"', book)))
        self.assertIn("Imprimir / Exportar PDF", book)
        self.assertIn("state.book = { entries: getEntries(), complete: false }", book)
        self.assertNotIn("localStorage", book)

        exam = (course / "mini-prova.html").read_text(encoding="utf-8")
        exam_positions = [int(value) for value in re.findall(r"a:(\d+)", exam)]
        self.assertEqual(10, len(exam_positions))
        self.assertLessEqual(max(exam_positions.count(i) for i in range(4)) - min(exam_positions.count(i) for i in range(4)), 1)
        self.assertIn("getOrder(state, 'mini-prova', 4)", exam)
        self.assertIn("score >= 7", exam)
        self.assertIn('minlength="150"', exam)
        self.assertIn('minlength="80"', exam)
        self.assertIn("Contribuição voluntária", exam)
        self.assertIn('href="https://www.asaas.com/000/c/sn1pse2obv3fpi7w"', exam)
        self.assertNotIn('id="contribution" disabled', exam)
        self.assertNotIn('id="shareCourse" class="secondary"', exam)
        self.assertIn('<a class="btn" id="contribution"', exam)
        self.assertIn('<button type="button" id="shareCourse">', exam)
        self.assertIn("Você recebeu aqui conteúdo de qualidade, do tipo que normalmente custaria alto. Nós disponibilizamos para você crescer, com o EU+ ao seu lado, sem colocar preço no valor do seu desenvolvimento. Se a gratidão pelo que aprendeu te move, faça uma contribuição voluntária pelo link. E compartilhe e divulgue nossas trilhas de formação, para que outras pessoas também recebam.", exam)
        self.assertNotIn("localStorage", exam)
        self.assertNotIn("gerarCertificado", exam)

        source = (course / "conteudo.md").read_text(encoding="utf-8")
        self.assertIn("Compare alternativas líquidas equivalentes", source)
        self.assertIn("aproximação com juros simples e exposição constante", source)
        self.assertIn("não como média universal", source)
        self.assertIn("Reuniões continuam úteis", source)
        self.assertIn("não prova que a conversa, isoladamente, causou a mudança", source)
        self.assertIn("Se todas as notas forem 4 ou 5", source)
        auto = (course / "autoavaliacao.html").read_text(encoding="utf-8")
        self.assertIn("allModulesVisited", auto)
        self.assertNotIn("allModulesDone", auto)
        self.assertIn("module.visited === true || module.done === true", auto)
        self.assertIn("quizzes pendentes não bloqueiam a autoavaliação", auto)
        self.assertNotIn("localStorage", auto)
        self.assertIn("sessionStorage", course_js)

    def test_course8_quiz_state_does_not_gate_module_completion(self):
        quiz = (ROOT / "cursos" / "shared" / "module-quiz.js").read_text(encoding="utf-8")
        change_start = quiz.index('form.addEventListener("change", (event) => {')
        change_end = quiz.index("\n    });", change_start)
        quiz_change_handler = quiz[change_start:change_end]
        self.assertNotIn(":concluido", quiz_change_handler)
        self.assertNotIn(":atividadeConcluida", quiz_change_handler)
        self.assertIn('sessionSet(`${storageKey}:concluido`, "true");', quiz)
        self.assertIn("quiz pendente não bloqueia o percurso; o certificado não está disponível nesta preparação", quiz)
        continue_js = (ROOT / "cursos" / "shared" / "continue-course.js").read_text(encoding="utf-8")
        self.assertIn('if (next[0] === "miniProva:concluida")', continue_js)
        self.assertIn("get(`modulo${number}:atividadeConcluida`)", continue_js)
        self.assertIn("caso pendente", continue_js)
        self.assertNotIn("quiz ou caso pendente", continue_js)


    def test_course9_is_public_with_official_number_and_course10_is_in_catalogue(self):
        catalogue = json.loads((ROOT / "catalogo-cursos.json").read_text(encoding="utf-8"))
        course9 = next(item for item in catalogue["cursos"] if item.get("slug") == "gestao-mudanca-cultura")
        self.assertEqual("Gestão de mudança e cultura", course9["titulo"])
        self.assertTrue(course9["disponivel"])
        self.assertEqual("cursos/gestao-mudanca-cultura/index.html", course9["url"])
        holding = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('name="robots" content="noindex, nofollow"', holding)
        self.assertNotIn("Em desenvolvimento", holding)
        self.assertIn('href="cursos/gestao-mudanca-cultura/index.html"', holding)
        self.assertEqual(set(range(1, 8)), {int(path.stem.removeprefix("modulo")) for path in (COURSE9 / "modulos").glob("modulo*.html")})
        home = text_content(self.trees[COURSE9 / "index.html"])
        self.assertIn("EU⁺ EXECUTIVO · CURSO 09", home)
        self.assertIn("acesso sem código ou login google", home.lower())
        self.assertIn("não emite certificado individual", home.lower())
        for page in COURSE9.rglob("*.html"):
            source = page.read_text(encoding="utf-8")
            self.assertNotIn("noindex", source.lower(), page.relative_to(ROOT))
            self.assertNotIn("Rascunho em revisão", source, page.relative_to(ROOT))
            self.assertNotIn("não catalogado", source.lower(), page.relative_to(ROOT))
        module = text_content(self.trees[COURSE9 / "modulos" / "modulo1.html"])
        self.assertIn("MÍNIMO 3 de 5 (60%)", module)
        self.assertIn("Você pode avançar com pendências", module)
        self.assertIn("elegibilidade ao certificado", module)
        exam_path = COURSE9 / "avaliacoes" / "mini-prova.html"
        exam = exam_path.read_text(encoding="utf-8")
        self.assertIn("MÍNIMO 7 de 10 (70%)", text_content(self.trees[exam_path]))
        self.assertIn('href="https://www.asaas.com/000/c/sn1pse2obv3fpi7w"', exam)
        self.assertIn('data-after-pass hidden', exam)
        self.assertIn('class="action-button contribution-action"', exam)
        self.assertIn('data-share-track', exam)
        self.assertNotIn('disabled>Contribuição voluntária', exam)
        self.assertIn("Você recebeu aqui conteúdo de qualidade, do tipo que normalmente custaria alto.", exam)
        self.assertIn(".contribution-option .contribution-action { width: 100%; margin-top: auto; }", (ROOT / "cursos" / "shared" / "course-draft.css").read_text(encoding="utf-8"))
        self.assertIn("Dados e análise para decisão", catalogue["cursos"][9]["titulo"])
        self.assertTrue(catalogue["cursos"][9]["disponivel"])
        self.assertEqual("14 h estimadas", catalogue["cursos"][9]["duracao"])
        self.assertEqual("cursos/dados-analise-decisao/index.html", catalogue["cursos"][9]["url"])

    def test_course10_is_complete_and_catalogued_without_search_indexing(self):
        course10 = ROOT / "cursos" / "dados-analise-decisao"
        module_paths = list((course10 / "modulos").glob("modulo*.html"))
        self.assertEqual(set(range(1, 8)), {int(path.stem.removeprefix("modulo")) for path in module_paths})
        home = self.trees[course10 / "index.html"]
        home_text = text_content(home)
        self.assertIn("Dados e análise para decisão", home_text)
        self.assertIn("14 horas", home_text)
        self.assertIn("Acesso aberto e gratuito", home_text)
        self.assertIn("Não é necessário login, código ou pagamento", home_text)
        self.assertNotIn("Rascunho curricular local", home_text)
        robots = [node.attrib.get("content", "") for node in elements(home, "meta") if node.attrib.get("name") == "robots"]
        self.assertIn("noindex,nofollow", robots)
        for number in range(1, 8):
            path = course10 / "modulos" / f"modulo{number}.html"
            root = self.trees[path]
            questions = [node for node in root.iter() if "quiz-question" in node.attrib.get("class", "").split()]
            self.assertEqual(5, len(questions), path.name)
            for question in questions:
                options = [node for node in question.iter() if "quiz-option" in node.attrib.get("class", "").split()]
                self.assertEqual(4, len(options), path.name)
                self.assertEqual(1, sum(any(child.attrib.get("data-correct") == "true" for child in option.iter()) for option in options))
                self.assertTrue(question.attrib.get("data-explanation", "").strip())
            case = next((node for node in elements(root, "textarea") if node.attrib.get("data-case-answer") == "true"), None)
            self.assertIsNotNone(case)
            self.assertEqual("80", case.attrib.get("data-minimum-length"))
            self.assertEqual("80", case.attrib.get("minlength"))
            if number < 7:
                self.assertIn("data-next-step", path.read_text(encoding="utf-8"))
            else:
                self.assertIn("../materiais/book.html", path.read_text(encoding="utf-8"))
        module_positions = []
        for number in range(1, 8):
            root = self.trees[course10 / "modulos" / f"modulo{number}.html"]
            for question in (node for node in root.iter() if "quiz-question" in node.attrib.get("class", "").split()):
                options = [node for node in question.iter() if "quiz-option" in node.attrib.get("class", "").split()]
                module_positions.append(next(i for i, option in enumerate(options) if any(child.attrib.get("data-correct") == "true" for child in option.iter())))
        self.assertEqual(35, len(module_positions))
        self.assertLessEqual(max(module_positions.count(i) for i in range(4)) - min(module_positions.count(i) for i in range(4)), 1)

        book = self.trees[course10 / "materiais" / "book.html"]
        entries = [node for node in elements(book, "textarea") if node.attrib.get("data-book-entry")]
        self.assertEqual(7, len(entries))
        self.assertTrue(all(node.attrib.get("minlength") == "80" for node in entries))
        self.assertIsNotNone(next((node for node in elements(book, "button") if node.attrib.get("id") == "validate-book"), None))
        self.assertIn("Imprimir / salvar em PDF", text_content(book))
        exam = self.trees[course10 / "avaliacoes" / "mini-prova.html"]
        exam_questions = [node for node in exam.iter() if "quiz-question" in node.attrib.get("class", "").split()]
        self.assertEqual(10, len(exam_questions))
        self.assertIn('data-quiz-threshold="7"', (course10 / "avaliacoes" / "mini-prova.html").read_text(encoding="utf-8"))
        self.assertEqual("150", next(node for node in elements(exam, "textarea") if node.attrib.get("id") == "aplicacao").attrib.get("minlength"))
        self.assertEqual("80", next(node for node in elements(exam, "textarea") if node.attrib.get("id") == "justificativa").attrib.get("minlength"))
        exam_positions = []
        for question in exam_questions:
            options = [node for node in question.iter() if "quiz-option" in node.attrib.get("class", "").split()]
            exam_positions.append(next(i for i, option in enumerate(options) if any(child.attrib.get("data-correct") == "true" for child in option.iter())))
            self.assertTrue(question.attrib.get("data-explanation", "").strip())
        self.assertLessEqual(max(exam_positions.count(i) for i in range(4)) - min(exam_positions.count(i) for i in range(4)), 1)
        self.assertIn("https://www.asaas.com/000/c/sn1pse2obv3fpi7w", (course10 / "avaliacoes" / "mini-prova.html").read_text(encoding="utf-8"))
        self.assertIn("data-share-track", (course10 / "avaliacoes" / "mini-prova.html").read_text(encoding="utf-8"))

        content = (course10 / "conteudo.md").read_text(encoding="utf-8")
        self.assertEqual(7, len(re.findall(r"^## Módulo \d+ —", content, flags=re.MULTILINE)))
        self.assertIn("14 horas", content)
        self.assertIn("## Referências oficiais", content)
        self.assertIn("https://www.ibge.gov.br/", content)
        sources = self.trees[course10 / "fontes.html"]
        self.assertGreaterEqual(len([node for node in elements(sources, "a") if node.attrib.get("href", "").startswith("https://")]), 6)
        self.assertIn("sessionStorage", (ROOT / "cursos" / "shared" / "continue-course-dados.js").read_text(encoding="utf-8"))
        catalogue = json.loads((ROOT / "catalogo-cursos.json").read_text(encoding="utf-8"))
        self.assertTrue(catalogue["cursos"][9]["disponivel"])
        self.assertEqual("dados-analise-decisao", catalogue["cursos"][9]["slug"])
        self.assertEqual("14 h estimadas", catalogue["cursos"][9]["duracao"])
        self.assertEqual({"totalCursos": 10, "totalModulos": 70, "cargaHorariaEstimada": "117h30"}, catalogue["resumoTrilha"])
        root_html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="cursos/dados-analise-decisao/index.html"', root_html)
        self.assertIn("70 módulos", root_html)
        self.assertIn("117h30", root_html)


if __name__ == "__main__":
    unittest.main()
