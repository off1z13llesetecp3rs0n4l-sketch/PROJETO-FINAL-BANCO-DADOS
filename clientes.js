const lista = document.getElementById('lista-clientes')
const formulario = document.getElementById('form-cliente')
const campoNome = document.getElementById('nome')
const campoEmail = document.getElementById('email')
const campoTelefone = document.getElementById('telefone')
const campoCpf = document.getElementById('cpf')
const avisoTelefone = document.getElementById('aviso-telefone')
const avisoCpf = document.getElementById('aviso-cpf')
const mensagem = document.getElementById('mensagem')

const LIMITE_TELEFONE = 15
const LIMITE_CPF = 14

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

function formatarTelefone(valor) {
    const digitos = String(valor || '').replace(/\D/g, '').slice(0, 11)
    if (!digitos) return ''

    let formatado = `(${digitos.slice(0, 2)}`
    if (digitos.length >= 3) {
        const meio = digitos.length > 10 ? digitos.slice(2, 7) : digitos.slice(2, 6)
        const fim = digitos.length > 10 ? digitos.slice(7, 11) : digitos.slice(6, 10)
        formatado += `) ${meio}`
        if (fim.length > 0) {
            formatado += `-${fim}`
        }
    }

    return formatado.slice(0, LIMITE_TELEFONE)
}

function formatarCPF(valor) {
    const digitos = String(valor || '').replace(/\D/g, '').slice(0, 11)
    if (!digitos) return ''

    let resultado = digitos
    if (digitos.length > 3) {
        resultado = `${digitos.slice(0, 3)}.${digitos.slice(3)}`
    }
    if (digitos.length > 6) {
        resultado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`
    }
    if (digitos.length > 9) {
        resultado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9, 11)}`
    }

    return resultado.slice(0, LIMITE_CPF)
}

function cpfValido(valor) {
    const cpf = String(valor || '').replace(/\D/g, '')
    if (cpf.length !== 11) return false
    if (/^(\d)\1{10}$/.test(cpf)) return false

    let soma = 0
    for (let i = 0; i < 9; i++) {
        soma += Number(cpf[i]) * (10 - i)
    }
    let resto = (soma * 10) % 11
    if (resto === 10 || resto === 11) resto = 0
    if (resto !== Number(cpf[9])) return false

    soma = 0
    for (let i = 0; i < 10; i++) {
        soma += Number(cpf[i]) * (11 - i)
    }
    resto = (soma * 10) % 11
    if (resto === 10 || resto === 11) resto = 0
    if (resto !== Number(cpf[10])) return false

    return true
}

function atualizarAvisoTelefone(valor, destino = avisoTelefone) {
    if (!destino) return
    const texto = String(valor || '')
    if (texto.length > LIMITE_TELEFONE) {
        destino.textContent = `O telefone não pode exceder ${LIMITE_TELEFONE} caracteres.`
        destino.className = 'mensagem mensagem-erro'
    } else {
        destino.textContent = ''
        destino.className = 'mensagem'
    }
}

function atualizarAvisoCPF(valor, destino = avisoCpf) {
    if (!destino) return
    const texto = String(valor || '').trim()
    const digitos = texto.replace(/\D/g, '')

    if (!texto) {
        destino.textContent = ''
        destino.className = 'mensagem'
        return
    }
    if (digitos.length === 11 && !cpfValido(texto)) {
        destino.textContent = 'CPF inválido'
        destino.className = 'mensagem mensagem-erro'
    } else {
        destino.textContent = ''
        destino.className = 'mensagem'
    }
}

function validarCamposCliente({ nome, email, telefone, cpf }) {
    const nomeLimpo = String(nome || '').trim()
    const emailLimpo = String(email || '').trim()
    const telefoneFormatado = formatarTelefone(telefone)
    const cpfFormatado = formatarCPF(cpf)

    if (!nomeLimpo) return { erro: 'Informe o nome do cliente.' }
    if (!emailLimpo) return { erro: 'Informe o e-mail do cliente.' }
    if (!telefoneFormatado) return { erro: 'Informe o telefone do cliente.' }
    if (telefoneFormatado.length > LIMITE_TELEFONE) {
        return { erro: `O telefone não pode exceder ${LIMITE_TELEFONE} caracteres.` }
    }
    if (!cpfFormatado) return { erro: 'Informe o CPF do cliente.' }
    if (!cpfValido(cpfFormatado)) return { erro: 'CPF inválido' }

    return {
        dados: {
            nome: nomeLimpo,
            email: emailLimpo,
            telefone: telefoneFormatado,
            cpf: cpfFormatado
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
        <span>Telefone: ${escaparHTML(formatarTelefone(cliente.telefone))}</span><br>
        <span>CPF: ${escaparHTML(formatarCPF(cliente.cpf))}</span>
    `

    const btnEditar = document.createElement('button')
    btnEditar.type = 'button'
    btnEditar.textContent = 'Editar'
    btnEditar.className = 'btn btn-editar'
    btnEditar.addEventListener('click', () => {
        idEmEdicao = cliente.id_cliente
        mostrarMensagem('')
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

function criarBlocoCampoEdicao(rotulo, inputEl, avisoEl = null) {
    const bloco = document.createElement('div')
    bloco.className = 'campo-grupo-pais'

    const label = document.createElement('span')
    label.textContent = rotulo
    label.style.fontSize = '12px'
    label.style.fontWeight = '700'
    label.style.color = '#1452b0'

    bloco.append(label, inputEl)
    if (avisoEl) {
        bloco.append(avisoEl)
    }
    return bloco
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
    inputTelefone.maxLength = LIMITE_TELEFONE
    inputTelefone.value = formatarTelefone(cliente.telefone || '')
    inputTelefone.className = 'input-edicao'
    inputTelefone.placeholder = `Telefone (máx. ${LIMITE_TELEFONE} car.)`

    const avisoEdicaoTelefone = document.createElement('small')
    avisoEdicaoTelefone.className = 'mensagem'
    atualizarAvisoTelefone(inputTelefone.value, avisoEdicaoTelefone)

    inputTelefone.addEventListener('input', () => {
        inputTelefone.value = formatarTelefone(inputTelefone.value)
        atualizarAvisoTelefone(inputTelefone.value, avisoEdicaoTelefone)
    })

    const inputCpf = document.createElement('input')
    inputCpf.type = 'text'
    inputCpf.maxLength = LIMITE_CPF
    inputCpf.value = formatarCPF(cliente.cpf || '')
    inputCpf.className = 'input-edicao'
    inputCpf.placeholder = 'CPF (000.000.000-00)'

    const avisoEdicaoCpf = document.createElement('small')
    avisoEdicaoCpf.className = 'mensagem'
    atualizarAvisoCPF(inputCpf.value, avisoEdicaoCpf)

    inputCpf.addEventListener('input', () => {
        inputCpf.value = formatarCPF(inputCpf.value)
        atualizarAvisoCPF(inputCpf.value, avisoEdicaoCpf)
    })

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
        mostrarMensagem('')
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

    item.append(
        criarBlocoCampoEdicao('Nome', inputNome),
        criarBlocoCampoEdicao('E-mail', inputEmail),
        criarBlocoCampoEdicao('Telefone', inputTelefone, avisoEdicaoTelefone),
        criarBlocoCampoEdicao('CPF', inputCpf, avisoEdicaoCpf),
        acoes
    )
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
        campoTelefone.value = formatarTelefone(campoTelefone.value)
        atualizarAvisoTelefone(campoTelefone.value, avisoTelefone)
    })
}

if (campoCpf) {
    campoCpf.addEventListener('input', () => {
        campoCpf.value = formatarCPF(campoCpf.value)
        atualizarAvisoCPF(campoCpf.value, avisoCpf)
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
            atualizarAvisoCPF('', avisoCpf)
            await carregarClientes()
        } catch (erro) {
            mostrarMensagem(`Erro: ${erro.message}`, 'erro')
        }
    })

    formulario.addEventListener('reset', () => {
        atualizarAvisoTelefone('', avisoTelefone)
        atualizarAvisoCPF('', avisoCpf)
        mostrarMensagem('')
    })
}

function mostrarMensagem(texto, tipo = 'sucesso') {
    if (!mensagem) return
    mensagem.textContent = texto
    mensagem.className = texto ? `mensagem mensagem-${tipo}` : 'mensagem'
}

carregarClientes()