from pathlib import Path
import re
import unittest
from urllib.parse import unquote, urlsplit

import html5lib

ROOT = Path(__file__).resolve().parents[1]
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
                self.assertTrue(target.is_file(), f"{page.relative_to(ROOT)} -> {href}")
                if parts.fragment:
                    if target == page.resolve():
                        target_ids = ids
                    else:
                        target_ids = {
                            node.attrib["id"]
                            for node in self.trees.get(target, tree(target)).iter()
                            if "id" in node.attrib
                        }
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
                    target = (page.parent / unquote(parts.path)).resolve()
                    self.assertTrue(target.is_file(), f"{page.relative_to(ROOT)} loads missing {value}")

    def test_apps_script_backend_is_disabled_until_deployed(self):
        config = (ROOT / "backend-config.js").read_text(encoding="utf-8")
        self.assertIn('appsScriptUrl: "https://script.google.com/macros/s/AKfycbzzNwsgyq0r1Yj8MDMk2NbCSnJyWNv_4_4oHzeJBrhA6XFpkqvL3bIALIfSdWobk0u6/exec"', config)
        self.assertIn("syncEnabled: false", config)
        self.assertIn("shareAssessmentAnswers: false", config)
        client = (ROOT / "backend-client.js").read_text(encoding="utf-8")
        self.assertIn("config.syncEnabled !== true || !config.appsScriptUrl", client)
        for page, root in self.trees.items():
            expected_path = "../backend-config.js" if page.parent != ROOT else "backend-config.js"
            script_sources = [node.attrib.get("src", "") for node in elements(root, "script")]
            self.assertIn(expected_path, script_sources, f"{page.relative_to(ROOT)} must load backend configuration")

    def test_each_module_has_a_complete_five_question_quiz(self):
        for number in range(1, 9):
            path = ROOT / "modulos" / f"modulo{number}.html"
            root = self.trees[path]
            questions = list(elements(root, "div"))
            questions = [node for node in questions if "pergunta-quiz" in node.attrib.get("class", "").split()]
            self.assertEqual(5, len(questions), f"{path.name}: expected five quiz questions")
            for question in questions:
                choices = [node for node in elements(question, "div") if "opcao-quiz" in node.attrib.get("class", "").split()]
                self.assertEqual(4, len(choices), f"{path.name}, {question.attrib.get('data-num')}: expected four choices")
                self.assertEqual(1, sum(node.attrib.get("data-correta") == "true" for node in choices), f"{path.name}, {question.attrib.get('data-num')}: exactly one correct choice")

    def test_course_syllabus_is_consistent(self):
        expected = [
            "Fundamentos da Liderança e Gestão",
            "Autoconhecimento e Inteligência Emocional",
            "Estilos de Liderança e Flexibilidade",
            "Pensamento Estratégico e Visão",
            "Gestão de Pessoas e Desenvolvimento de Equipes",
            "Comunicação Eficaz e Influência",
            "Liderando Mudanças",
            "Ética e Legado do Líder",
        ]
        index = self.trees[ROOT / "index.html"]
        certificate = self.trees[ROOT / "certificado.html"]
        final_module = self.trees[ROOT / "modulos" / "modulo8.html"]
        index_text = text_content(index)
        certificate_text = text_content(certificate)
        final_text = text_content(final_module)
        for title in expected:
            self.assertIn(title, index_text)
            self.assertIn(title, certificate_text)
            self.assertIn(title, final_text)

    def test_support_materials_are_integrated_and_printable(self):
        index = self.trees[ROOT / "index.html"]
        index_text = text_content(index)
        self.assertNotIn("LINK A INSERIR", index_text)
        self.assertTrue((ROOT / "materiais" / "plano-de-acao.html").is_file())
        materials = {
            "Manual prático da análise SWOT": "guia-swot",
            "Guia prático de metas SMART": "guia-smart",
            "Modelos de feedback e desempenho": "modelos-feedback",
            "Apostila de apoio do curso": "apostila-curso",
        }
        index_anchors = [node.attrib.get("href", "") for node in elements(index, "a")]
        for title, stem in materials.items():
            page = ROOT / "materiais" / f"{stem}.html"
            pdf = ROOT / "materiais" / f"{stem}.pdf"
            self.assertIn(title, index_text)
            self.assertTrue(page.is_file(), f"Missing material page: {page.name}")
            self.assertTrue(pdf.is_file(), f"Missing downloadable PDF: {pdf.name}")
            self.assertIn(f"materiais/{stem}.html", index_anchors)
            self.assertIn(f"materiais/{stem}.pdf", index_anchors)
            material_text = text_content(self.trees[page])
            self.assertIn("Imprimir / salvar em PDF", material_text)
            self.assertIn("Salvar como PDF", material_text)

    def test_every_support_field_has_a_specific_example(self):
        materials = [
            "materiais/plano-de-acao.html",
            "materiais/guia-swot.html",
            "materiais/guia-smart.html",
            "materiais/modelos-feedback.html",
            "materiais/apostila-curso.html",
        ]
        for relpath in materials:
            path = ROOT / relpath
            root = self.trees[path]
            textareas = list(elements(root, "textarea"))
            self.assertTrue(textareas, f"{relpath} has no fillable fields")
            for field in textareas:
                field_id = field.attrib.get("id", "")
                help_id = field.attrib.get("aria-describedby", "")
                self.assertTrue(help_id, f"{relpath}#{field_id} is missing aria-describedby")
                help_text = next(
                    (node for node in elements(root, "small") if node.attrib.get("id") == help_id),
                    None,
                )
                self.assertIsNotNone(help_text, f"{relpath}#{field_id} has no visible help text")
                self.assertIn("Ex.", text_content(help_text), f"{relpath}#{field_id} needs a concrete example")

    def test_readme_no_longer_claims_materials_are_pending(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertNotIn("Links de materiais pendentes", readme)
        self.assertNotIn("Alguns materiais externos ainda exibem", readme)

    def test_module_hours_match_the_announced_total(self):
        hours = []
        for number in range(1, 9):
            page = (ROOT / "modulos" / f"modulo{number}.html").read_text(encoding="utf-8")
            match = re.search(r"Tempo estimado:</strong>\s*([0-9]+(?:[.,][0-9]+)?) horas", page)
            self.assertIsNotNone(match, f"Módulo {number} is missing its estimated duration")
            hours.append(float(match.group(1).replace(",", ".")))
        self.assertEqual(19, sum(hours))
        self.assertIn("19 horas", text_content(self.trees[ROOT / "index.html"]))
        self.assertIn("19 horas", text_content(self.trees[ROOT / "certificado.html"]))


if __name__ == "__main__":
    unittest.main()
