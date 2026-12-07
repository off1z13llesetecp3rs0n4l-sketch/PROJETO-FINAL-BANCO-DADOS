// Este arquivo roda no navegador. O navegador conversa com o server.js
// pelas rotas /api; a senha do banco nunca é enviada para o navegador.
const lista = document.getElementById('lista-produtos')
const formulario = document.getElementById('form-produto')
const campoNome = document.getElementById('nome')
const campoValidade = document.getElementById('validade')
const campoPreco = document.getElementById('preco')
const campoDescricao = document.getElementById('descricao')
const mensagem = document.getElementById('mensagem')

let produtos = []
let idEmEdicao = null

function escaparHTML(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

function formatarData(data) {
    if (!data) return '-'
    const parteData = String(data).split('T')[0]
    const [ano, mes, dia] = parteData.split('-')
    return ano && mes && dia ? `${dia}/${mes}/${ano}` : parteData
}

function paraInputDate(data) {
    if (!data) return ''
    return String(data).split('T')[0]
}

function formatarPreco(valor) {
    const numero = Number(valor)
    if (Number.isNaN(numero)) return '0,00'
    return numero.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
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

function validarCamposProduto({ nome, validade, preco, descricao }) {
    const nomeLimpo = String(nome || '').trim()
    const validadeLimpa = String(validade || '').trim()
    const precoNumero = Number(preco)
    const descricaoLimpa = String(descricao || '').trim()

    if (!nomeLimpo) return { erro: 'Informe o nome do produto.' }
    if (!validadeLimpa) return { erro: 'Informe a validade.' }
    if (Number.isNaN(precoNumero) || precoNumero < 0) return { erro: 'Informe um preço válido.' }
    if (!descricaoLimpa) return { erro: 'Informe a descrição.' }

    return {
        dados: {
            nome: nomeLimpo,
            validade: validadeLimpa,
            preco: precoNumero,
            descricao: descricaoLimpa
        }
    }
}

async function carregarProdutos() {
    if (!lista) return
    lista.innerHTML = '<li class="lista-vazia">Carregando...</li>'
    try {
        const resposta = await fetch('/api/produtos')
        const dados = await lerRespostaJSON(resposta)
        if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível carregar os produtos')
        produtos = Array.isArray(dados) ? dados : []
        renderizarLista()
    } catch (erro) {
        lista.innerHTML = ''
        mostrarMensagem(`Erro: ${erro.message}`, 'erro')
    }
}

function renderizarLista() {
    if (!lista) return
    lista.innerHTML = ''
    if (produtos.length === 0) {
        lista.innerHTML = '<li class="lista-vazia">Nenhum produto cadastrado!</li>'
        return
    }
    for (const produto of produtos) {
        lista.appendChild(produto.id_produto === idEmEdicao
            ? criarItemEdicao(produto)
            : criarItemVisualizacao(produto))
    }
}

function criarItemVisualizacao(produto) {
    const item = document.createElement('li')
    item.className = 'categoria-item'

    const info = document.createElement('div')
    info.className = 'categoria-info'
    info.innerHTML = `
        <strong>#${escaparHTML(produto.id_produto)} — ${escaparHTML(produto.nome)}</strong><br>
        <span>Validade: ${escaparHTML(formatarData(produto.validade))}</span> ·
        <span>Preço: R$ ${escaparHTML(formatarPreco(produto.preco))}</span><br>
        <span>Descrição: ${escaparHTML(produto.descricao)}</span>
    `

    const btnEditar = document.createElement('button')
    btnEditar.type = 'button'
    btnEditar.textContent = 'Editar'
    btnEditar.className = 'btn btn-editar'
    btnEditar.addEventListener('click', () => {
        idEmEdicao = produto.id_produto
        renderizarLista()
    })

    const btnExcluir = document.createElement('button')
    btnExcluir.type = 'button'
    btnExcluir.textContent = 'Excluir'
    btnExcluir.className = 'btn btn-excluir'
    btnExcluir.addEventListener('click', () => excluirProduto(produto.id_produto))

    const acoes = document.createElement('div')
    acoes.className = 'categoria-acoes'
    acoes.append(btnEditar, btnExcluir)
    item.append(info, acoes)
    return item
}

function criarItemEdicao(produto) {
    const item = document.createElement('li')
    item.className = 'categoria-item categoria-item-edicao'

    const inputNome = document.createElement('input')
    inputNome.type = 'text'
    inputNome.value = produto.nome || ''
    inputNome.className = 'input-edicao'
    inputNome.placeholder = 'Nome do produto'
    inputNome.setAttribute('aria-label', 'Nome do produto')

    const inputValidade = document.createElement('input')
    inputValidade.type = 'date'
    inputValidade.value = paraInputDate(produto.validade)
    inputValidade.className = 'input-edicao'
    inputValidade.setAttribute('aria-label', 'Validade do produto')

    const inputPreco = document.createElement('input')
    inputPreco.type = 'number'
    inputPreco.step = '0.01'
    inputPreco.min = '0'
    inputPreco.value = produto.preco ?? ''
    inputPreco.className = 'input-edicao'
    inputPreco.placeholder = 'Preço'
    inputPreco.setAttribute('aria-label', 'Preço do produto')

    const inputDescricao = document.createElement('input')
    inputDescricao.type = 'text'
    inputDescricao.value = produto.descricao || ''
    inputDescricao.className = 'input-edicao'
    inputDescricao.placeholder = 'Descrição do produto'
    inputDescricao.setAttribute('aria-label', 'Descrição do produto')

    const salvarEdicao = () => {
        editarProduto(produto.id_produto, {
            nome: inputNome.value,
            validade: inputValidade.value,
            preco: inputPreco.value,
            descricao: inputDescricao.value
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

    for (const campo of [inputNome, inputValidade, inputPreco, inputDescricao]) {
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
    item.append(inputNome, inputValidade, inputPreco, inputDescricao, acoes)
    inputNome.focus()
    return item
}

async function editarProduto(id, dadosProduto) {
    const validacao = validarCamposProduto(dadosProduto)
    if (validacao.erro) return mostrarMensagem(validacao.erro, 'erro')

    try {
        const resposta = await fetch(`/api/produtos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(validacao.dados)
        })
        const dados = await lerRespostaJSON(resposta)
        if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível editar')
        idEmEdicao = null
        mostrarMensagem(`Produto "${dados.nome || validacao.dados.nome}" atualizado!`)
        await carregarProdutos()
    } catch (erro) {
        mostrarMensagem(`Erro: ${erro.message}`, 'erro')
    }
}

async function excluirProduto(id) {
    if (!confirm('Tem certeza de que deseja excluir este produto?')) return
    try {
        const resposta = await fetch(`/api/produtos/${id}`, { method: 'DELETE' })
        const dados = await lerRespostaJSON(resposta)
        if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível excluir')
        if (idEmEdicao === id) idEmEdicao = null
        mostrarMensagem(`Produto "${dados.nome || 'selecionado'}" excluído!`)
        await carregarProdutos()
    } catch (erro) {
        mostrarMensagem(`Erro: ${erro.message}`, 'erro')
    }
}

if (formulario) {
    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault()
        const validacao = validarCamposProduto({
            nome: campoNome?.value,
            validade: campoValidade?.value,
            preco: campoPreco?.value,
            descricao: campoDescricao?.value
        })
        if (validacao.erro) return mostrarMensagem(validacao.erro, 'erro')

        try {
            const resposta = await fetch('/api/produtos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(validacao.dados)
            })
            const dados = await lerRespostaJSON(resposta)
            if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível cadastrar')
            mostrarMensagem(`Produto "${dados.nome || validacao.dados.nome}" cadastrado!`)
            formulario.reset()
            await carregarProdutos()
        } catch (erro) {
            mostrarMensagem(`Erro: ${erro.message}`, 'erro')
        }
    })

    formulario.addEventListener('reset', () => mostrarMensagem(''))
}

function mostrarMensagem(texto, tipo = 'sucesso') {
    if (!mensagem) return
    mensagem.textContent = texto
    mensagem.className = texto ? `mensagem mensagem-${tipo}` : 'mensagem'
}

carregarProdutos()