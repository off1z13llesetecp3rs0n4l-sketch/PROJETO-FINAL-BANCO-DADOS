const lista = document.getElementById('lista-clientes')
const formulario = document.getElementById('form-cliente')
const campoNome = document.getElementById('nome')
const campoEmail = document.getElementById('email')
const campoTelefone = document.getElementById('telefone')
const campoCpf = document.getElementById('cpf')
const avisoTelefone = document.getElementById('aviso-telefone')
const mensagem = document.getElementById('mensagem')

const LIMITE_TELEFONE = 17

let clientes = []
let idEmEdicao = null

function escaparHTML(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

async function lerRespostaJSON(resposta) {
    const texto = await resposta.text()
    if (!texto) return {}
    try {
        return JSON.parse(texto)
    } catch {
        return { erro: `Resposta inesperada do servidor (HTTP ${resposta.status})` }
    }
}

function atualizarAvisoTelefone(valor, destino = avisoTelefone) {
    if (!destino) return
    const texto = String(valor || '')
    if (texto.length >= LIMITE_TELEFONE) {
        destino.textContent = `O telefone não pode exceder ${LIMITE_TELEFONE} caracteres.`
        destino.className = 'mensagem mensagem-erro'
    } else {
        destino.textContent = ''
        destino.className = 'mensagem'
    }
}

function validarCamposCliente({ nome, email, telefone, cpf }) {
    const nomeLimpo = String(nome || '').trim()
    const emailLimpo = String(email || '').trim()
    const telefoneLimpo = String(telefone || '').trim()
    const cpfLimpo = String(cpf || '').trim()

    if (!nomeLimpo) return { erro: 'Informe o nome do cliente.' }
    if (!emailLimpo) return { erro: 'Informe o e-mail do cliente.' }
    if (!telefoneLimpo) return { erro: 'Informe o telefone do cliente.' }
    if (telefoneLimpo.length > LIMITE_TELEFONE) {
        return { erro: `O telefone não pode exceder ${LIMITE_TELEFONE} caracteres.` }
    }
    if (!cpfLimpo) return { erro: 'Informe o CPF do cliente.' }

    return {
        dados: {
            nome: nomeLimpo,
            email: emailLimpo,
            telefone: telefoneLimpo,
            cpf: cpfLimpo
        }
    }
}

async function carregarClientes() {
    if (!lista) return
    lista.innerHTML = '<li class="lista-vazia">Carregando...</li>'
    try {
        const resposta = await fetch('/api/clientes')
        const dados = await lerRespostaJSON(resposta)
        if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível carregar os clientes')
        clientes = Array.isArray(dados) ? dados : []
        renderizarLista()
    } catch (erro) {
        lista.innerHTML = ''
        mostrarMensagem(`Erro: ${erro.message}`, 'erro')
    }
}

function renderizarLista() {
    if (!lista) return
    lista.innerHTML = ''
    if (clientes.length === 0) {
        lista.innerHTML = '<li class="lista-vazia">Nenhum cliente cadastrado!</li>'
        return
    }
    for (const cliente of clientes) {
        lista.appendChild(cliente.id_cliente === idEmEdicao
            ? criarItemEdicao(cliente)
            : criarItemVisualizacao(cliente))
    }
}

function criarItemVisualizacao(cliente) {
    const item = document.createElement('li')
    item.className = 'categoria-item'

    const info = document.createElement('div')
    info.className = 'categoria-info'
    info.innerHTML = `
        <strong>#${escaparHTML(cliente.id_cliente)} — ${escaparHTML(cliente.nome)}</strong><br>
        <span>E-mail: ${escaparHTML(cliente.email)}</span> ·
        <span>Telefone: ${escaparHTML(cliente.telefone)}</span><br>
        <span>CPF: ${escaparHTML(cliente.cpf)}</span>
    `

    const btnEditar = document.createElement('button')
    btnEditar.type = 'button'
    btnEditar.textContent = 'Editar'
    btnEditar.className = 'btn btn-editar'
    btnEditar.addEventListener('click', () => {
        idEmEdicao = cliente.id_cliente
        renderizarLista()
    })

    const btnExcluir = document.createElement('button')
    btnExcluir.type = 'button'
    btnExcluir.textContent = 'Excluir'
    btnExcluir.className = 'btn btn-excluir'
    btnExcluir.addEventListener('click', () => excluirCliente(cliente.id_cliente))

    const acoes = document.createElement('div')
    acoes.className = 'categoria-acoes'
    acoes.append(btnEditar, btnExcluir)
    item.append(info, acoes)
    return item
}

function criarItemEdicao(cliente) {
    const item = document.createElement('li')
    item.className = 'categoria-item categoria-item-edicao'

    const inputNome = document.createElement('input')
    inputNome.type = 'text'
    inputNome.value = cliente.nome || ''
    inputNome.className = 'input-edicao'
    inputNome.placeholder = 'Nome do cliente'

    const inputEmail = document.createElement('input')
    inputEmail.type = 'email'
    inputEmail.value = cliente.email || ''
    inputEmail.className = 'input-edicao'
    inputEmail.placeholder = 'E-mail'

    const inputTelefone = document.createElement('input')
    inputTelefone.type = 'text'
    inputTelefone.value = cliente.telefone || ''
    inputTelefone.maxLength = LIMITE_TELEFONE
    inputTelefone.className = 'input-edicao'
    inputTelefone.placeholder = `Telefone (máx. ${LIMITE_TELEFONE})`

    const avisoEdicao = document.createElement('small')
    avisoEdicao.className = 'mensagem'
    atualizarAvisoTelefone(inputTelefone.value, avisoEdicao)

    inputTelefone.addEventListener('input', () => {
        atualizarAvisoTelefone(inputTelefone.value, avisoEdicao)
    })

    const inputCpf = document.createElement('input')
    inputCpf.type = 'text'
    inputCpf.value = cliente.cpf || ''
    inputCpf.className = 'input-edicao'
    inputCpf.placeholder = 'CPF'

    const salvarEdicao = () => {
        editarCliente(cliente.id_cliente, {
            nome: inputNome.value,
            email: inputEmail.value,
            telefone: inputTelefone.value,
            cpf: inputCpf.value
        })
    }

    const cancelarEdicao = () => {
        idEmEdicao = null
        renderizarLista()
    }

    const btnSalvar = document.createElement('button')
    btnSalvar.type = 'button'
    btnSalvar.textContent = 'Salvar'
    btnSalvar.className = 'btn btn-salvar'
    btnSalvar.addEventListener('click', salvarEdicao)

    const btnCancelar = document.createElement('button')
    btnCancelar.type = 'button'
    btnCancelar.textContent = 'Cancelar'
    btnCancelar.className = 'btn btn-cancelar'
    btnCancelar.addEventListener('click', cancelarEdicao)

    for (const campo of [inputNome, inputEmail, inputTelefone, inputCpf]) {
        campo.addEventListener('keydown', (evento) => {
            if (evento.key === 'Enter') {
                evento.preventDefault()
                salvarEdicao()
            }
            if (evento.key === 'Escape') {
                cancelarEdicao()
            }
        })
    }

    const acoes = document.createElement('div')
    acoes.className = 'categoria-acoes'
    acoes.append(btnSalvar, btnCancelar)
    item.append(inputNome, inputEmail, inputTelefone, avisoEdicao, inputCpf, acoes)
    inputNome.focus()
    return item
}

async function editarCliente(id, dadosCliente) {
    const validacao = validarCamposCliente(dadosCliente)
    if (validacao.erro) return mostrarMensagem(validacao.erro, 'erro')

    try {
        const resposta = await fetch(`/api/clientes/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(validacao.dados)
        })
        const dados = await lerRespostaJSON(resposta)
        if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível editar')
        idEmEdicao = null
        mostrarMensagem(`Cliente "${dados.nome || validacao.dados.nome}" atualizado!`)
        await carregarClientes()
    } catch (erro) {
        mostrarMensagem(`Erro: ${erro.message}`, 'erro')
    }
}

async function excluirCliente(id) {
    if (!confirm('Tem certeza de que deseja excluir este cliente?')) return
    try {
        const resposta = await fetch(`/api/clientes/${id}`, { method: 'DELETE' })
        const dados = await lerRespostaJSON(resposta)
        if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível excluir')
        if (idEmEdicao === id) idEmEdicao = null
        mostrarMensagem(`Cliente "${dados.nome || 'selecionado'}" excluído!`)
        await carregarClientes()
    } catch (erro) {
        mostrarMensagem(`Erro: ${erro.message}`, 'erro')
    }
}

if (campoTelefone) {
    campoTelefone.addEventListener('input', () => {
        atualizarAvisoTelefone(campoTelefone.value, avisoTelefone)
    })
}

if (formulario) {
    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault()
        const validacao = validarCamposCliente({
            nome: campoNome?.value,
            email: campoEmail?.value,
            telefone: campoTelefone?.value,
            cpf: campoCpf?.value
        })
        if (validacao.erro) return mostrarMensagem(validacao.erro, 'erro')

        try {
            const resposta = await fetch('/api/clientes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(validacao.dados)
            })
            const dados = await lerRespostaJSON(resposta)
            if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível cadastrar')
            mostrarMensagem(`Cliente "${dados.nome || validacao.dados.nome}" cadastrado!`)
            formulario.reset()
            atualizarAvisoTelefone('', avisoTelefone)
            await carregarClientes()
        } catch (erro) {
            mostrarMensagem(`Erro: ${erro.message}`, 'erro')
        }
    })

    formulario.addEventListener('reset', () => {
        atualizarAvisoTelefone('', avisoTelefone)
        mostrarMensagem('')
    })
}

function mostrarMensagem(texto, tipo = 'sucesso') {
    if (!mensagem) return
    mensagem.textContent = texto
    mensagem.className = texto ? `mensagem mensagem-${tipo}` : 'mensagem'
}

carregarClientes()