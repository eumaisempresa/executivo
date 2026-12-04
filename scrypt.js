// Mostrar seção correta
function mostrarSecao(idSecao) {
    // Esconde todas as seções
    document.querySelectorAll('.secao').forEach(sec => {
        sec.classList.remove('visivel');
    });
    // Mostra a seção selecionada
    document.getElementById(idSecao).classList.add('visivel');
    // Atualiza menu
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('ativo');
    });
    document.querySelector(`[data-secao="${idSecao}"]`)?.classList.add('ativo');
    // Rola para o topo suavemente
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Mostrar quiz
function mostrarQuiz(idQuiz) {
    document.getElementById(idQuiz).style.display = 'block';
}

// Marcar progresso
function marcarProgresso(porcentagem) {
    document.getElementById('barraProgresso').style.width = porcentagem + '%';
    document.getElementById('textoProgresso').textContent = porcentagem + '% concluído';
}

// Responder quiz
function resposta(elemento, correta) {
    // Remove cores anteriores
    document.querySelectorAll('.quiz-opcao').forEach(op => {
        op.classList.remove('correta', 'errada');
    });
    // Adiciona cor correta
    if (correta) {
        elemento.classList.add('correta');
        document.getElementById('quiz1-acerto').classList.add('correto');
        document.getElementById('quiz1-erro').classList.remove('errado');
    } else {
        elemento.classList.add('errada');
        document.getElementById('quiz1-erro').classList.add('errado');
        document.getElementById('quiz1-acerto').classList.remove('correto');
    }
}

// Inicializar navegação do menu quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            const idSecao = this.getAttribute('data-secao');
            mostrarSecao(idSecao);
        });
    });
});
