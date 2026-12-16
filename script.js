
// @ts-nocheck

// ==========================================
// FOCUS LIFE - CÓDIGO PRINCIPAL
// ==========================================

// 1. DATA

const hoje = new Date();

function dataISO(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

const dataHoje = dataISO(hoje);


// 2. CARREGAR DADOS

function carregarDados(chave, valorPadrao) {
    try {
        const dados = localStorage.getItem(chave);
        return dados ? JSON.parse(dados) : valorPadrao;
    } catch (erro) {
        return valorPadrao;
    }
}

let tarefas = carregarDados("tarefas", []);

let habitos = carregarDados("habitos", [
    { nome: "Estudar", concluido: false },
    { nome: "Ler um livro", concluido: false },
    { nome: "Fazer exercício", concluido: false },
    { nome: "Beber água", concluido: false },
    { nome: "Organizar o dia", concluido: false }
]);

let metas = carregarDados("metas", []);

let historicoHabitos =
    carregarDados("historicoHabitos", {});


// Garantir que os dados antigos continuam compatíveis

habitos = habitos.map(habito => ({
    nome: habito.nome,
    concluido: Boolean(habito.concluido)
}));


// 3. GUARDAR DADOS

function guardarTarefas() {
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
}

function guardarHabitos() {
    localStorage.setItem("habitos", JSON.stringify(habitos));
}

function guardarMetas() {
    localStorage.setItem("metas", JSON.stringify(metas));
}

function guardarHistorico() {
    localStorage.setItem(
        "historicoHabitos",
        JSON.stringify(historicoHabitos)
    );
}


// 4. NAVEGAÇÃO

const botoesMenu = document.querySelectorAll(".menu-item");
const paginas = document.querySelectorAll(".pagina");

botoesMenu.forEach(botao => {
    botao.addEventListener("click", () => {
        const destino = botao.dataset.pagina;
        const paginaDestino = document.getElementById(destino);

        if (!paginaDestino) return;

        paginas.forEach(pagina => {
            pagina.classList.remove("ativa");
        });

        botoesMenu.forEach(item => {
            item.classList.remove("ativo");
        });

        paginaDestino.classList.add("ativa");
        botao.classList.add("ativo");
    });
});


// 5. HISTÓRICO DO DIA

function guardarHistoricoHoje() {
    historicoHabitos[dataHoje] =
        habitos.map(habito => habito.concluido);

    guardarHistorico();

    mostrarMatrizHabitos();
    atualizarAnaliseMensal();
}


// 6. MOSTRAR HÁBITOS

function mostrarHabitos() {
    const lista = document.getElementById("listaHabitos");

    if (!lista) return;

    lista.innerHTML = "";

    habitos.forEach((habito, indice) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = habito.concluido;

        const texto = document.createElement("span");
        texto.textContent = habito.nome;

        if (habito.concluido) {
            texto.classList.add("concluida");
        }

        // CONCLUIR HÁBITO

        checkbox.addEventListener("change", () => {
            habitos[indice].concluido = checkbox.checked;

            guardarHabitos();
            guardarHistoricoHoje();

            mostrarHabitos();
            atualizarEstatisticas();
        });

        // EDITAR HÁBITO

        const editar = document.createElement("button");
        editar.textContent = "Editar";

        editar.addEventListener("click", () => {
            const novoNome = prompt(
                "Escreve o novo nome do hábito:",
                habito.nome
            );

            if (novoNome === null) return;

            if (novoNome.trim() === "") {
                alert("O nome não pode ficar vazio!");
                return;
            }

            habitos[indice].nome = novoNome.trim();

            guardarHabitos();
            mostrarHabitos();
            mostrarMatrizHabitos();
        });

        // APAGAR HÁBITO

        const apagar = document.createElement("button");
        apagar.textContent = "Apagar";

        apagar.addEventListener("click", () => {
            const confirmar = confirm(
                "Queres mesmo apagar este hábito?"
            );

            if (!confirmar) return;

            habitos.splice(indice, 1);

            Object.keys(historicoHabitos).forEach(data => {
                if (Array.isArray(historicoHabitos[data])) {
                    historicoHabitos[data].splice(indice, 1);
                }
            });

            guardarHabitos();
            guardarHistorico();
            mostrarHabitos();
            mostrarMatrizHabitos();
            atualizarEstatisticas();
            atualizarAnaliseMensal();
        });

        li.appendChild(checkbox);
        li.appendChild(texto);
        li.appendChild(editar);
        li.appendChild(apagar);

        lista.appendChild(li);
    });

    const concluidos =
        habitos.filter(h => h.concluido).length;

    const percentagem = habitos.length
        ? Math.round((concluidos / habitos.length) * 100)
        : 0;

    const progresso =
        document.getElementById("progressoHabitos");

    if (progresso) {
        progresso.textContent = `Progresso: ${percentagem}%`;
    }
}


// 7. ADICIONAR HÁBITOS

const btnAdicionarHabito =
    document.getElementById("btnAdicionarHabito");

if (btnAdicionarHabito) {
    btnAdicionarHabito.addEventListener("click", () => {
        const campo = document.getElementById("novoHabito");

        const nome = campo.value.trim();

        if (nome === "") {
            alert("Escreve o nome do hábito!");
            return;
        }

        habitos.push({
            nome: nome,
            concluido: false
        });

        // Atualizar os registos antigos

        Object.keys(historicoHabitos).forEach(data => {
            if (!Array.isArray(historicoHabitos[data])) {
                historicoHabitos[data] = [];
            }

            historicoHabitos[data].push(false);
        });

        guardarHabitos();
        guardarHistorico();

        mostrarHabitos();
        mostrarMatrizHabitos();
        atualizarEstatisticas();
        atualizarAnaliseMensal();

        campo.value = "";
    });
}


// 8. TAREFAS SEMANAIS

function mostrarTarefas() {
    const lista = document.getElementById("listaTarefas");

    if (!lista) return;

    lista.innerHTML = "";

    tarefas.forEach((tarefa, indice) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = tarefa.concluida;

        const texto = document.createElement("span");

        texto.textContent =
            `${tarefa.dia}: ${tarefa.nome}`;

        if (tarefa.concluida) {
            texto.classList.add("concluida");
        }

        checkbox.addEventListener("change", () => {
            tarefas[indice].concluida = checkbox.checked;

            guardarTarefas();
            mostrarTarefas();
            atualizarEstatisticas();
        });

        const apagar = document.createElement("button");
        apagar.textContent = "Apagar";

        apagar.addEventListener("click", () => {
            tarefas.splice(indice, 1);

            guardarTarefas();
            mostrarTarefas();
            atualizarEstatisticas();
        });

        li.appendChild(checkbox);
        li.appendChild(texto);
        li.appendChild(apagar);

        lista.appendChild(li);
    });
}


// ADICIONAR TAREFAS

const btnAdicionar =
    document.getElementById("btnAdicionar");

if (btnAdicionar) {
    btnAdicionar.addEventListener("click", () => {
        const campo = document.getElementById("tarefa");
        const dia = document.getElementById("dia");

        const nome = campo.value.trim();

        if (nome === "") {
            alert("Escreve uma tarefa primeiro!");
            return;
        }

        tarefas.push({
            nome: nome,
            dia: dia.value,
            concluida: false
        });

        guardarTarefas();
        mostrarTarefas();
        atualizarEstatisticas();

        campo.value = "";
    });
}


// 9. METAS PESSOAIS

function mostrarMetas() {
    const lista = document.getElementById("listaMetas");

    if (!lista) return;

    lista.innerHTML = "";

    metas.forEach((meta, indice) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = meta.concluida;

        const texto = document.createElement("span");
        texto.textContent = meta.nome;

        if (meta.concluida) {
            texto.classList.add("meta-concluida");
        }

        checkbox.addEventListener("change", () => {
            metas[indice].concluida = checkbox.checked;

            guardarMetas();
            mostrarMetas();
        });

        const apagar = document.createElement("button");
        apagar.textContent = "Apagar";

        apagar.addEventListener("click", () => {
            metas.splice(indice, 1);

            guardarMetas();
            mostrarMetas();
        });

        li.appendChild(checkbox);
        li.appendChild(texto);
        li.appendChild(apagar);

        lista.appendChild(li);
    });
}


// ADICIONAR METAS

const btnAdicionarMeta =
    document.getElementById("btnAdicionarMeta");

if (btnAdicionarMeta) {
    btnAdicionarMeta.addEventListener("click", () => {
        const campo = document.getElementById("novaMeta");

        const nome = campo.value.trim();

        if (nome === "") {
            alert("Escreve uma meta primeiro!");
            return;
        }

        metas.push({
            nome: nome,
            concluida: false
        });

        guardarMetas();
        mostrarMetas();

        campo.value = "";
    });
}


// 10. ESTATÍSTICAS GERAIS

function atualizarEstatisticas() {
    const total =
        document.getElementById("totalTarefas");

    const concluidas =
        document.getElementById("tarefasConcluidas");

    const habitosConcluidos =
        document.getElementById("habitosConcluidos");

    const percentagemGeral =
        document.getElementById("percentagemGeral");

    const totalTarefas = tarefas.length;

    const tarefasFeitas =
        tarefas.filter(t => t.concluida).length;

    const habitosFeitos =
        habitos.filter(h => h.concluido).length;

    if (total) total.textContent = totalTarefas;

    if (concluidas) concluidas.textContent = tarefasFeitas;

    if (habitosConcluidos) {
        habitosConcluidos.textContent = habitosFeitos;
    }

    const percentagem = habitos.length
        ? Math.round((habitosFeitos / habitos.length) * 100)
        : 0;

    if (percentagemGeral) {
        percentagemGeral.textContent =
            `Progresso dos hábitos: ${percentagem}%`;
    }
}


// 11. TEMPORIZADOR POMODORO

let tempoRestante = 25 * 60;
let temporizador = null;

function mostrarRelogio() {
    const relogio = document.getElementById("relogio");

    if (!relogio) return;

    const minutos = Math.floor(tempoRestante / 60);
    const segundos = tempoRestante % 60;

    relogio.textContent =
        `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
}

const iniciarFoco =
    document.getElementById("iniciarFoco");

const pausarFoco =
    document.getElementById("pausarFoco");

const reiniciarFoco =
    document.getElementById("reiniciarFoco");

if (iniciarFoco) {
    iniciarFoco.addEventListener("click", () => {
        if (temporizador !== null) return;

        temporizador = setInterval(() => {
            if (tempoRestante > 0) {
                tempoRestante--;
                mostrarRelogio();
            } else {
                clearInterval(temporizador);
                temporizador = null;

                alert("Parabéns! Terminaste a tua sessão de foco.");
            }
        }, 1000);
    });
}

if (pausarFoco) {
    pausarFoco.addEventListener("click", () => {
        clearInterval(temporizador);
        temporizador = null;
    });
}

if (reiniciarFoco) {
    reiniciarFoco.addEventListener("click", () => {
        clearInterval(temporizador);
        temporizador = null;

        tempoRestante = 25 * 60;

        mostrarRelogio();
    });
}


// 12. MATRIZ MENSAL DE HÁBITOS

function mostrarMatrizHabitos() {
    const tabela =
        document.getElementById("matrizHabitos");

    if (!tabela) return;

    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const totalDias =
        new Date(ano, mes + 1, 0).getDate();

    tabela.innerHTML = "";

    const cabecalho = document.createElement("tr");

    const titulo = document.createElement("th");
    titulo.textContent = "Hábitos";

    cabecalho.appendChild(titulo);

    for (let dia = 1; dia <= totalDias; dia++) {
        const th = document.createElement("th");

        th.textContent = dia;

        cabecalho.appendChild(th);
    }

    tabela.appendChild(cabecalho);

    habitos.forEach((habito, indiceHabito) => {
        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = habito.nome;

        linha.appendChild(nome);

        for (let dia = 1; dia <= totalDias; dia++) {
            const celula = document.createElement("td");
            const checkbox = document.createElement("input");

            const data = new Date(ano, mes, dia);
            const chave = dataISO(data);

            checkbox.type = "checkbox";

            const registo = historicoHabitos[chave];

            checkbox.checked = Boolean(
                registo && registo[indiceHabito]
            );

            checkbox.disabled = data > hoje;

            checkbox.addEventListener("change", () => {
                if (!historicoHabitos[chave]) {
                    historicoHabitos[chave] =
                        habitos.map(() => false);
                }

                historicoHabitos[chave][indiceHabito] =
                    checkbox.checked;

                if (chave === dataHoje) {
                    habitos[indiceHabito].concluido =
                        checkbox.checked;

                    guardarHabitos();
                    mostrarHabitos();
                    atualizarEstatisticas();
                }

                guardarHistorico();
                atualizarAnaliseMensal();
            });

            celula.appendChild(checkbox);
            linha.appendChild(celula);
        }

        tabela.appendChild(linha);
    });
}


// 13. ANÁLISE MENSAL

function atualizarAnaliseMensal() {
    const percentagemMensal =
        document.getElementById("percentagemMensal");

    const diasRegistados =
        document.getElementById("diasRegistados");

    const barraMensal =
        document.getElementById("barraMensal");

    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const registosDoMes =
        Object.keys(historicoHabitos).filter(chave => {
            const data = new Date(chave + "T00:00:00");

            return data.getFullYear() === ano &&
                data.getMonth() === mes;
        });

    let totalPossivel = 0;
    let totalFeito = 0;

    registosDoMes.forEach(chave => {
        const registo = historicoHabitos[chave];

        if (!Array.isArray(registo)) return;

        totalPossivel += habitos.length;
        totalFeito += registo.filter(Boolean).length;
    });

    const percentagem = totalPossivel
        ? Math.round((totalFeito / totalPossivel) * 100)
        : 0;

    if (percentagemMensal) {
        percentagemMensal.textContent = `${percentagem}%`;
    }

    if (diasRegistados) {
        diasRegistados.textContent =
            `Dias acompanhados: ${registosDoMes.length}`;
    }

    if (barraMensal) {
        barraMensal.style.width = `${percentagem}%`;
    }

    desenharGrafico();
}


// 14. GRÁFICO DE CONSISTÊNCIA

function desenharGrafico() {
    const canvas =
        document.getElementById("graficoConsistencia");

    if (!canvas) return;

    const contexto = canvas.getContext("2d");

    if (!contexto) return;

    const largura = canvas.width;
    const altura = canvas.height;

    contexto.clearRect(0, 0, largura, altura);

    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();
    const totalDias = hoje.getDate();

    const valores = [];

    for (let dia = 1; dia <= totalDias; dia++) {
        const chave = dataISO(
            new Date(ano, mes, dia)
        );

        const registo = historicoHabitos[chave];

        if (!registo || habitos.length === 0) {
            valores.push(0);
        } else {
            const feitos = registo.filter(Boolean).length;

            valores.push(
                (feitos / habitos.length) * 100
            );
        }
    }

    const margem = 35;

    const alturaGrafico = altura - margem * 2;
    const larguraGrafico = largura - margem * 2;

    // LINHAS DE REFERÊNCIA

    contexto.strokeStyle = "#292d29";
    contexto.lineWidth = 1;

    for (let i = 0; i <= 4; i++) {
        const y = margem + (alturaGrafico / 4) * i;

        contexto.beginPath();
        contexto.moveTo(margem, y);
        contexto.lineTo(largura - margem, y);
        contexto.stroke();

        contexto.fillStyle = "#999";
        contexto.font = "12px Arial";

        contexto.fillText(
            `${100 - i * 25}%`,
            2,
            y + 4
        );
    }

    // LINHA DO GRÁFICO

    if (valores.length > 0) {
        contexto.beginPath();

        valores.forEach((valor, indice) => {
            const x = valores.length === 1
                ? margem
                : margem +
                  (indice / (valores.length - 1)) * larguraGrafico;

            const y = margem + alturaGrafico -
                (valor / 100) * alturaGrafico;

            if (indice === 0) {
                contexto.moveTo(x, y);
            } else {
                contexto.lineTo(x, y);
            }
        });

        contexto.strokeStyle = "#d5f36a";
        contexto.lineWidth = 3;
        contexto.stroke();

        // PONTOS DO GRÁFICO

        valores.forEach((valor, indice) => {
            const x = valores.length === 1
                ? margem
                : margem +
                  (indice / (valores.length - 1)) * larguraGrafico;

            const y = margem + alturaGrafico -
                (valor / 100) * alturaGrafico;

            contexto.beginPath();

            contexto.arc(x, y, 4, 0, Math.PI * 2);

            contexto.fillStyle = "#d5f36a";
            contexto.fill();
        });
    }
}


// 15. INICIAR A APLICAÇÃO

mostrarHabitos();
mostrarTarefas();
mostrarMetas();
mostrarRelogio();

guardarHistoricoHoje();

atualizarEstatisticas();
mostrarMatrizHabitos();
atualizarAnaliseMensal();
