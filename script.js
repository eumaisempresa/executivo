// ======================================
// CURSO DE LIDERANÇA — FUNÇÕES GERAIS
// ======================================

console.log('🎓 Curso de Liderança — Arquivos carregados com sucesso!');

// ===== SISTEMA DE PROGRESSO =====
const Progresso = {
    get: function() {
        return JSON.parse(localStorage.getItem('progressoCurso') || '{}');
    },
    
    setModuloConcluido: function(numeroModulo) {
        const progresso = this.get();
        progresso[numeroModulo] = {
            concluido: true,
            data: new Date().toLocaleDateString('pt-BR')
        };
        localStorage.setItem('progressoCurso', JSON.stringify(progresso));
        console.log(`✅ Módulo ${numeroModulo} marcado como concluído!`);
    },
    
    getTotalConcluidos: function() {
        return Object.keys(this.get()).length;
    },
    
    getPorcentagem: function() {
        const totalModulos = 8;
        const concluidos = this.getTotalConcluidos();
        return Math.round((concluidos / totalModulos) * 100);
    }
};

// ===== SISTEMA DE QUIZ =====
function inicializarQuiz() {
    let acertos = 0;
    let respondidas = 0;
    const totalPerguntas = document.querySelectorAll('.pergunta-quiz').length;
    
    document.querySelectorAll('.opcao-quiz').forEach(opcao => {
        opcao.addEventListener('click', function() {
            const pergunta = this.closest('.pergunta-quiz');
            const feedback = pergunta.querySelector('.feedback');
            
            if (pergunta.classList.contains('respondida')) return;
            pergunta.classList.add('respondida');
            respondidas++;
            
            // Marca a escolha do usuário
            pergunta.querySelectorAll('.opcao-quiz').forEach(opt => {
                opt.style.pointerEvents = 'none';
                opt.style.opacity = '0.7';
            });
            this.style.opacity = '1';
            
            if (this.dataset.correta === 'true') {
                this.classList.add('opcao-correta');
                acertos++;
                if (feedback) {
                    feedback.innerHTML = '<span style="color:#166534; font-weight:bold;">✅ Correto! </span>' + (feedback.dataset.texto || '');
                    feedback.style.display = 'block';
                    feedback.className = 'feedback feedback-correto';
                }
            } else {
                this.classList.add('opcao-errada');
                const correta = pergunta.querySelector('[data-correta="true"]');
                if (correta) correta.classList.add('opcao-correta');
                if (feedback) {
                    feedback.innerHTML = '<span style="color:#991b1b; font-weight:bold;">❌ Incorreto. </span>' + (feedback.dataset.texto || '');
                    feedback.style.display = 'block';
                    feedback.className = 'feedback feedback-errado';
                }
            }
            
            // Mostra botão de concluir quando todas forem respondidas
            if (respondidas === totalPerguntas) {
                const botao = document.querySelector('.botao-concluir');
                if (botao) botao.style.display = 'block';
            }
        });
    });
}

// ===== FUNÇÃO PARA CONCLUIR MÓDULO =====
function concluirModulo(numeroModulo) {
    const mensagem = document.querySelector('.mensagem-concluido');
    const areaQuiz = document.querySelector('.area-quiz');
    const navFinal = document.getElementById('navFinal');
    
    if (areaQuiz) areaQuiz.style.display = 'none';
    if (mensagem) mensagem.style.display = 'block';
    if (navFinal) navFinal.style.display = 'none';
    
    // Salva progresso
    if (numeroModulo) {
        Progresso.setModuloConcluido(numeroModulo);
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    // Inicializa quiz se existir na página
    if (document.querySelector('.area-quiz')) {
        inicializarQuiz();
    }
    
    // Atualiza barra de progresso na página inicial
    const barraProgresso = document.getElementById('barraProgresso');
    if (barraProgresso) {
        const porcentagem = Progresso.getPorcentagem();
        barraProgresso.style.width = porcentagem + '%';
        barraProgresso.textContent = porcentagem + '%';
    }
});
