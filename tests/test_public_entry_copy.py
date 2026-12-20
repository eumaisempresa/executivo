import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PublicEntryCopyTests(unittest.TestCase):
    def test_course7_copy_matches_open_access_model(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        course = (ROOT / "cursos" / "negociacao-comunicacao-executiva" / "index.html").read_text(encoding="utf-8")

        self.assertNotIn('href="validar-certificado.html"', html)
        for legacy_phrase in (
            "código de uso único por e-mail",
            "passe guest",
            "60 dias",
            "validar em até 10 minutos",
        ):
            self.assertNotIn(legacy_phrase, html)

        for page in (html, course):
            self.assertIn("sem código", page)
        self.assertIn("Para solicitar o certificado de conclusão da trilha", course)
        self.assertIn("cadastro opcional para salvar progresso não está habilitado nesta integração", html)
        self.assertIn("modelo da trilha prevê cadastro opcional para salvar progresso", course)
        self.assertIn("fluxo ainda não está habilitado nesta integração", course)
        self.assertIn("sem código ou login Google", html)
        self.assertIn("apenas na sessão atual", html)
        self.assertIn("não emite certificado individual", course)

        self.assertEqual(len(re.findall(r'href="cursos/[^" ]+/index\.html"', html)), 9)
        self.assertEqual(len(re.findall(r'class="cartao-curso cartao-somente-titulo"', html)), 1)
        self.assertIn("https://ails.eumaisempresa.com.br/privacidade/", html)


if __name__ == "__main__":
    unittest.main()
