// Configuração inicial
const canvas = document.getElementById("tela");
const ctx = canvas.getContext("2d");

const canvasConfetes = document.getElementById("confetes");
const ctxConfetes = canvasConfetes.getContext("2d");

const tamanhoBloco = 20;

let minhoca = [];
let comida = { x: 0, y: 0, tipo: "cenoura" };
let obstaculos = [];

let direcaoAtual = "direita";
let proximaDirecao = "direita";

let pontos = 0;
let larguraMinhoca = 14;
let corMinhoca = "#d095e7";

let jogoRodando = false;
let intervaloDoJogo;
let nivelSelecionado = 1;
let corEscolhida = false;


// controle de telas
function esconder(id) {
    document.getElementById(id).classList.add("escondido");
}

function mostrar(id) {
    document.getElementById(id).classList.remove("escondido");
}


// Navegação entre as telas iniciais
function mostrarEscolha() {
    esconder("inicio");
    mostrar("comoJogar");
}

function mostrarCreditos() {
    esconder("comoJogar");
    mostrar("creditos");
}

function irParaEscolha() {
    esconder("creditos");
    mostrar("escolha");
}

function voltarComoJogar() {
    esconder("creditos");
    mostrar("comoJogar");
}


function selecionarMinhoca(cor) {
    corEscolhida = true;
    
    if (cor === "azul") corMinhoca = "#135bbb";
    if (cor === "laranja") corMinhoca = "#d98235";
    if (cor === "roxa") corMinhoca = "#8157a8";

    document.getElementById("selecionada").textContent = "Minhoca " + cor + " selecionada!";
}

function mostrarNiveis() {
    if (!corEscolhida) {
        alert("Por favor, escolha uma cor de minhoca primeiro!");
        return;
    }
    esconder("escolha");
    mostrar("niveis");
}

function selecionarNivel(nivel) {
    nivelSelecionado = nivel;
    document.getElementById("nivelSelecionado").textContent = "Nível " + nivel + " selecionado!";
}

function iniciarJogo() {
    esconder("niveis");
    mostrar("jogo");
    reiniciarJogo();
}


// Lógica
function reiniciarJogo() {
    clearInterval(intervaloDoJogo);
    pararConfetes();
    esconder("celebracao");

    // Posição inicial da minhoca (3 quadradinhos)
    minhoca = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 }
    ];

    direcaoAtual = "direita";
    proximaDirecao = "direita";
    pontos = 0;
    larguraMinhoca = 14;

    document.getElementById("mensagem").textContent = "";
    document.getElementById("nivelAtual").textContent = nivelSelecionado;

    // Ajusta a velocidade conforme o nível escolhido
    let velocidade = 160; // Nível 1
    let qtdObstaculos = 8;

    if (nivelSelecionado === 2) {
        velocidade = 120;
        qtdObstaculos = 16;
    } else if (nivelSelecionado === 3) {
        velocidade = 80;
        qtdObstaculos = 26;
    }

    criarObstaculos(qtdObstaculos);
    gerarComida();
    atualizarPlacar();

    jogoRodando = true;
    desenharTudo();

    // Loop principal do jogo
    intervaloDoJogo = setInterval(cicloDoJogo, velocidade);
}

function cicloDoJogo() {
    direcaoAtual = proximaDirecao;

    // Pega a cabeça atual e calcula a nova posição
    let cabeca = { x: minhoca[0].x, y: minhoca[0].y };

    if (direcaoAtual === "direita") cabeca.x += tamanhoBloco;
    if (direcaoAtual === "esquerda") cabeca.x -= tamanhoBloco;
    if (direcaoAtual === "cima") cabeca.y -= tamanhoBloco;
    if (direcaoAtual === "baixo") cabeca.y += tamanhoBloco;

    // Verificações de colisões
    
    // Bater na parede
    let bateuNaParedes = cabeca.x < 0 || cabeca.y < 0 || cabeca.x >= canvas.width || cabeca.y >= canvas.height;
    
    // Bater no próprio corpo
    let corpoParaVerificar = minhoca.slice(0, -1);
    let bateuNoCorpo = corpoParaVerificar.some(p => p.x === cabeca.x && p.y === cabeca.y);

    // Bater em obstáculo
    let bateuEmObstaculo = obstaculos.some(p => p.x === cabeca.x && p.y === cabeca.y);

    if (bateuNaParedes || bateuNoCorpo || bateuEmObstaculo) {
        encerrarJogo("Fim de jogo! Você bateu.");
        return;
    }

    // Adiciona a nova cabeça na frente
    minhoca.unshift(cabeca);

    // Verificando se comeu a comida
    let comeuComida = (cabeca.x === comida.x && cabeca.y === comida.y);

    if (comeuComida) {
        if (comida.tipo === "cenoura") {
            pontos++;
        } else {
            larguraMinhoca += 3;
            if (larguraMinhoca > 40) larguraMinhoca = 40;
        }

        // Verificando condição de vitória (10 cenouras ou largura máxima)
        if (pontos >= 10 || larguraMinhoca >= 40) {
            encerrarJogo("Parabéns! Você venceu o jogo!");
            return;
        }

        gerarComida();
    } else {
        // Se não comeu, remove o último pedaço (mantém o tamanho andando)
        minhoca.pop();
    }

    atualizarPlacar();
    desenharTudo();
}


// Gráficos
function desenharTudo() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenhar obstáculos
    ctx.fillStyle = "#6e2b96";
    obstaculos.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, tamanhoBloco, tamanhoBloco);
    });

    // Desenhar comida (Cenoura ou Hambúrguer)
    ctx.font = "20px Arial";
    let emoji = (comida.tipo === "cenoura") ? "🥕" : "🍔";
    ctx.fillText(emoji, comida.x, comida.y + 19);

    // Desenhar a minhoca
    minhoca.forEach(parte => {
        ctx.fillStyle = corMinhoca;
        ctx.beginPath();
        ctx.arc(
            parte.x + tamanhoBloco / 2,
            parte.y + tamanhoBloco / 2,
            larguraMinhoca / 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
    });
}


// Itens no mapa
function criarObstaculos(quantidade) {
    obstaculos = [];

    while (obstaculos.length < quantidade) {
        let novoObs = {
            x: Math.floor(Math.random() * 30) * tamanhoBloco,
            y: Math.floor(Math.random() * 20) * tamanhoBloco
        };

        // Evita colocar em cima da posição inicial da minhoca
        let pertoDoInicio = novoObs.x < 280 && novoObs.y >= 160 && novoObs.y <= 220;
        
        if (!pertoDoInicio) {
            obstaculos.push(novoObs);
        }
    }
}

function gerarComida() {
    comida.x = Math.floor(Math.random() * 30) * tamanhoBloco;
    comida.y = Math.floor(Math.random() * 20) * tamanhoBloco;

    // Sorteia o tipo (50% de chance para cada)
    comida.tipo = (Math.random() < 0.5) ? "cenoura" : "hamburguer";
}

function atualizarPlacar() {
    document.getElementById("cenouras").textContent = pontos;
    document.getElementById("largura").textContent = larguraMinhoca;
}


// Controles
document.addEventListener("keydown", function(evento) {
    if (!jogoRodando) return;

    // Evita que a página role com as setas do teclado
    if (evento.key.startsWith("Arrow")) {
        evento.preventDefault();
    }

    // Impede que a minhoca volte para trás em cima do próprio pescoço
    if (evento.key === "ArrowRight" && direcaoAtual !== "esquerda") proximaDirecao = "direita";
    if (evento.key === "ArrowLeft" && direcaoAtual !== "direita") proximaDirecao = "esquerda";
    if (evento.key === "ArrowUp" && direcaoAtual !== "baixo") proximaDirecao = "cima";
    if (evento.key === "ArrowDown" && direcaoAtual !== "cima") proximaDirecao = "baixo";
});

function encerrarJogo(texto) {
    clearInterval(intervaloDoJogo);
    jogoRodando = false;

    document.getElementById("mensagem").textContent = texto + " Pontuação: " + pontos;

    if (texto.includes("venceu")) {
        mostrar("celebracao");
        criarConfetes();
    }
}


function voltarInicio() {
    clearInterval(intervaloDoJogo);
    pararConfetes();
    jogoRodando = false;

    esconder("celebracao");
    esconder("jogo");
    esconder("escolha");
    esconder("niveis");
    esconder("comoJogar");
    esconder("creditos");

    mostrar("inicio");
}

function voltarEscolha() {
    esconder("niveis");
    mostrar("escolha");
}


// Confetes
let listaConfetes = [];
let idAnimacaoConfetes;

function criarConfetes() {
    pararConfetes();
    listaConfetes = [];

    for (let i = 0; i < 100; i++) {
        listaConfetes.push({
            x: Math.random() * canvasConfetes.width,
            y: Math.random() * canvasConfetes.height,
            tamanho: Math.random() * 6 + 4,
            velY: Math.random() * 3 + 1,
            cor: ["#eb168b", "#ffcc00", "#135bbb", "#8157a8"][Math.floor(Math.random() * 4)]
        });
    }

    animarConfetes();
}

function animarConfetes() {
    ctxConfetes.clearRect(0, 0, canvasConfetes.width, canvasConfetes.height);

    listaConfetes.forEach(c => {
        ctxConfetes.fillStyle = c.cor;
        ctxConfetes.fillRect(c.x, c.y, c.tamanho, c.tamanho * 1.5);

        c.y += c.velY;
        if (c.y > canvasConfetes.height) c.y = 0;
    });

    idAnimacaoConfetes = requestAnimationFrame(animarConfetes);
}

function pararConfetes() {
    cancelAnimationFrame(idAnimacaoConfetes);
    ctxConfetes.clearRect(0, 0, canvasConfetes.width, canvasConfetes.height);
}
