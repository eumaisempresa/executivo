import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PublicEntryCopyTests(unittest.TestCase):
    def test_entry_copy_matches_guest_front_limits(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn('href="validar-certificado.html"', html)
        self.assertNotIn("Não pedimos cadastro, e-mail nem pagamento", html)
        self.assertNotIn("Cadastro, e-mail e pagamento não são necessários", html)
        self.assertIn("código de uso único por e-mail", html)
        self.assertIn("10 minutos", html)
        self.assertIn("60 dias", html)
        self.assertIn("O passe guest vale para toda a frente", html)
        self.assertIn("não cria conta", html)
        self.assertIn("somente na sessão atual", html)
        self.assertIn("login Google", html)
        self.assertIn("não suporta catálogo curricular", html)
        self.assertIn("emissão e validação de certificados", html)
        self.assertEqual(len(re.findall(r'href="cursos/[^" ]+/index\.html"', html)), 5)
        self.assertEqual(len(re.findall(r'class="cartao-curso cartao-somente-titulo"', html)), 5)
        self.assertIn("https://ails.eumaisempresa.com.br/privacidade/", html)


if __name__ == "__main__":
    unittest.main()
