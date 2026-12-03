const formulario = document.getElementById('form-produto')
const lista = document.getElementById('lista-produtos')
const mensagem = document.getElementById('mensagem-produto')

async function carregarProdutos() {
    try {
        const resposta = await fetch('/api/produtos')
        const produtos = await resposta.json()
        if (!resposta.ok) throw new Error(produtos.erro)
        lista.innerHTML = ''
        if (!produtos.length) lista.innerHTML = '<li class="lista-vazia">Nenhum produto cadastrado.</li>'
        produtos.forEach(produto => {
            const item = document.createElement('li')
            item.className = 'categoria-item'
            const info = document.createElement('span')
            info.className = 'categoria-info'
            info.textContent = `#${produto.id_produto} ${produto.nome} — ${produto.descricao} — R$ ${Number(produto.preco).toFixed(2)} — ${String(produto.validade).slice(0, 10)}`
            const editar = document.createElement('button')
            editar.className = 'btn-editar'; editar.textContent = 'Editar'; editar.onclick = () => editarProduto(produto)
            const excluir = document.createElement('button')
            excluir.className = 'btn-excluir'; excluir.textContent = 'Excluir'; excluir.onclick = () => excluirProduto(produto.id_produto)
            const botoes = document.createElement('div')
            botoes.className = 'categoria-acoes'; botoes.append(editar, excluir)
            item.append(info, botoes); lista.append(item)
        })
    } catch (erro) { mensagem.textContent = erro.message }
}

formulario.onsubmit = async evento => {
    evento.preventDefault()
    const produto = {
        nome: document.getElementById('nome').value.trim(),
        descricao: document.getElementById('descricao-produto').value.trim(),
        preco: document.getElementById('preco').value,
        validade: document.getElementById('validade').value
    }
    const resposta = await fetch('/api/produtos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(produto) })
    const resultado = await resposta.json()
    mensagem.textContent = resposta.ok ? 'Produto cadastrado!' : resultado.erro
    if (resposta.ok) { formulario.reset(); carregarProdutos() }
}

async function editarProduto(produto) {
    const nome = prompt('Nome:', produto.nome); if (nome === null) return
    const descricao = prompt('Descrição:', produto.descricao); if (descricao === null) return
    const preco = prompt('Preço:', produto.preco); if (preco === null) return
    const validade = prompt('Validade (AAAA-MM-DD):', String(produto.validade).slice(0, 10)); if (validade === null) return
    const resposta = await fetch(`/api/produtos/${produto.id_produto}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome, descricao, preco, validade }) })
    const resultado = await resposta.json()
    mensagem.textContent = resposta.ok ? 'Produto atualizado!' : resultado.erro
    if (resposta.ok) carregarProdutos()
}

async function excluirProduto(id) {
    if (!confirm('Deseja excluir este produto?')) return
    const resposta = await fetch(`/api/produtos/${id}`, { method: 'DELETE' })
    const resultado = await resposta.json()
    mensagem.textContent = resposta.ok ? 'Produto excluído!' : resultado.erro
    if (resposta.ok) carregarProdutos()
}

carregarProdutos()