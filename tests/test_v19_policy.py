import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SLUGS = [
    "lideranca",
    "financas-estrategia",
    "governanca-carreira",
    "operacao-vendas-b2b",
    "planejamento-indicadores",
    "ia-gestao-executiva",
]


class V19FrontendPolicyTests(unittest.TestCase):
    def test_certificate_client_uses_only_final_evaluation_threshold(self):
        for slug in SLUGS:
            source = (ROOT / "cursos" / slug / "euplus-course-client.js").read_text(encoding="utf-8")
            self.assertIn("certificateEvidenceComplete", source)
            self.assertIn("score >= 70", source)
            self.assertIn("Consentimento explícito do certificado necessário", source)
            self.assertNotIn("todas as atividades obrigatórias", source)
            self.assertNotIn("Módulos, Books e mini-prova precisam estar concluídos", source)

    def test_certificate_request_is_disabled_and_progress_sync_is_separate(self):
        for slug in SLUGS:
            source = (ROOT / "cursos" / slug / "certificado.html").read_text(encoding="utf-8")
            self.assertIn('id="consentimento-certificado" type="checkbox"', source)
            self.assertNotIn('id="consentimento-certificado" type="checkbox" checked', source)
            self.assertIn("desmarcado por padrão", source)
            self.assertIn("mínimo de 70%", source)
            self.assertIn("módulos, quizzes, Books e atividades são opcionais", source)
            self.assertIn('disabled aria-disabled="true"', source)
            self.assertIn("A integração de progresso em conta é opcional e depende de consentimento separado", source)

    def test_public_validation_reveals_only_first_name_and_date_with_public_consent(self):
        page = (ROOT / "validar-certificado.html").read_text(encoding="utf-8")
        script = (ROOT / "validar-certificado.js").read_text(encoding="utf-8")
        self.assertIn("autorização específica vigente", page)
        self.assertIn("somente o primeiro nome e a data de conclusão", page)
        self.assertIn("Sem autorização ou após revogação", page)
        self.assertIn("ALLOWED_RESPONSE_KEYS", script)
        self.assertIn("FIRST_NAME_PATTERN", script)
        self.assertIn("isRealIsoDate", script)
        self.assertNotIn("resposta.publicConsent", script)
        self.assertNotIn("resposta.revoked", script)
        self.assertIn("raw.firstName", script)
        self.assertIn("raw.date", script)
        self.assertNotIn("resposta.completedAt", script)
        self.assertNotIn("resposta.courseName", script)
        self.assertNotIn("resposta.maskedName", script)

    def test_legacy_backend_and_certificates_remain_disabled(self):
        source = (ROOT / "backend-config.js").read_text(encoding="utf-8")
        self.assertIn("syncEnabled: false", source)
        self.assertIn("EUPlusMF_PUBLIC_ENABLED = true", source)
        self.assertIn("certificateValidationEnabled: false", source)
        self.assertIn("shareAssessmentAnswers: false", source)


if __name__ == "__main__":
    unittest.main()
