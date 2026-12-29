import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PublicEntryCopyTests(unittest.TestCase):
    def test_published_catalog_and_course_copy_match_open_access_model(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        course7 = (ROOT / "cursos" / "negociacao-comunicacao-executiva" / "index.html").read_text(encoding="utf-8")
        course10 = (ROOT / "cursos" / "dados-analise-decisao" / "index.html").read_text(encoding="utf-8")

        self.assertIn('name="robots" content="noindex, nofollow"', html)
        self.assertNotIn("Em desenvolvimento", html)
        self.assertIn("10 cursos", html.lower())
        self.assertIn("70 módulos", html.lower())
        self.assertIn("117h30", html)
        self.assertIn("carga horária total estimada", html.lower())
        self.assertIn('href="cursos/dados-analise-decisao/index.html"', html)
        self.assertNotIn('href="validar-certificado.html"', html)
        self.assertIn("sem login, código ou passe", html)
        self.assertIn("e-mail verificado", html)
        self.assertIn("Acesso aberto e sincronização opcional", html)
        self.assertNotIn("Quando esses fluxos forem habilitados", html)
        self.assertIn("consentimentos próprios", html)
        for legacy_phrase in (
            "código de uso único por e-mail",
            "passe guest",
            "60 dias",
            "validar em até 10 minutos",
        ):
            self.assertNotIn(legacy_phrase, html)

        self.assertIn("Acesso direto ao conteúdo, sem código e sem login Google.", course7)
        self.assertIn("e-mail verificado e consentimentos próprios", course7)
        self.assertIn("manifesto oficial das 70 atividades", course7)
        self.assertIn("não emite certificado individual", course7)
        self.assertIn("https://ails.eumaisempresa.com.br/privacidade/", html)

        self.assertIn("Curso 10 de 10", course10)
        self.assertIn("Acesso aberto e gratuito", course10)
        self.assertNotIn("Rascunho curricular local", course10)
        self.assertNotIn("fora do catálogo", course10.lower())


if __name__ == "__main__":
    unittest.main()
