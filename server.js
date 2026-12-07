// Servidor da Loja do Zé: o navegador conversa com este servidor;
// somente este servidor conversa com o Neon.
require('dotenv').config({ quiet: true })
const http = require('http')
const fs = require('fs')
const path = require('path')
const { executarQueryNeon } = require('./script_db_quantum.js')

const PORTA = process.env.PORT || 3001
const arquivos = {
    '/': { arquivo: 'index.html', tipo: 'text/html; charset=utf-8' },
    '/index.html': { arquivo: 'index.html', tipo: 'text/html; charset=utf-8' },
    '/app.js': { arquivo: 'app.js', tipo: 'text/javascript; charset=utf-8' },
    '/style.css': { arquivo: 'style.css', tipo: 'text/css; charset=utf-8' },
    '/produtos.html': { arquivo: 'produtos.html', tipo: 'text/html; charset=utf-8' },
    '/produtos.js': { arquivo: 'produtos.js', tipo: 'text/javascript; charset=utf-8' }
}

function responderJSON(res, status, dados) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(dados))
}

function lerCorpo(req) {
    return new Promise((resolve, reject) => {
        let corpo = ''
        req.on('data', pedaco => {
            corpo += pedaco
            if (corpo.length > 1_000_000) {
                reject(new Error('Corpo demasiado grande'))
                req.destroy()
            }
        })
        req.on('end', () => {
            try { resolve(JSON.parse(corpo || '{}')) }
            catch (erro) { reject(erro) }
        })
        req.on('error', reject)
    })
}

const servidor = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)

    // --- ROTAS DE CATEGORIAS ---
    if (url.pathname === '/api/categorias' && req.method === 'GET') {
        const linhas = await executarQueryNeon('SELECT * FROM categoria ORDER BY id_categoria')
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao consultar o banco' })
        return responderJSON(res, 200, linhas)
    }

    if (url.pathname === '/api/categorias' && req.method === 'POST') {
        let corpo
        try { corpo = await lerCorpo(req) }
        catch { return responderJSON(res, 400, { erro: 'JSON inválido' }) }
        const descricao = String(corpo.descricao || '').trim()
        if (!descricao) return responderJSON(res, 400, { erro: 'Informe a descrição' })
        const linhas = await executarQueryNeon(
            'INSERT INTO categoria (descricao) VALUES ($1) RETURNING *', [descricao]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao inserir no banco' })
        return responderJSON(res, 201, linhas[0])
    }

    const correspondenciaCategoria = url.pathname.match(/^\/api\/categorias\/(\d+)$/)
    if (correspondenciaCategoria && req.method === 'PUT') {
        let corpo
        try { corpo = await lerCorpo(req) }
        catch { return responderJSON(res, 400, { erro: 'JSON inválido' }) }
        const id = Number(correspondenciaCategoria[1])
        const descricao = String(corpo.descricao || '').trim()
        if (!descricao) return responderJSON(res, 400, { erro: 'Informe a descrição' })
        const linhas = await executarQueryNeon(
            'UPDATE categoria SET descricao = $1 WHERE id_categoria = $2 RETURNING *', [descricao, id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao atualizar no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Categoria não encontrada' })
        return responderJSON(res, 200, linhas[0])
    }

    if (correspondenciaCategoria && req.method === 'DELETE') {
        const id = Number(correspondenciaCategoria[1])
        const linhas = await executarQueryNeon(
            'DELETE FROM categoria WHERE id_categoria = $1 RETURNING *', [id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao excluir no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Categoria não encontrada' })
        return responderJSON(res, 200, linhas[0])
    }

    // --- ROTAS DE PRODUTOS ---
    if (url.pathname === '/api/produtos' && req.method === 'GET') {
        const linhas = await executarQueryNeon(
            'SELECT id_produto, nome, validade, preco, descricao FROM produto ORDER BY id_produto DESC'
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao consultar os produtos' })
        return responderJSON(res, 200, linhas)
    }

    if (url.pathname === '/api/produtos' && req.method === 'POST') {
        let corpo
        try { corpo = await lerCorpo(req) }
        catch { return responderJSON(res, 400, { erro: 'JSON inválido' }) }

        const nome = String(corpo.nome || '').trim()
        const validade = String(corpo.validade || '').trim()
        const preco = Number(corpo.preco)
        const descricao = String(corpo.descricao || '').trim()

        if (!nome) return responderJSON(res, 400, { erro: 'Informe o nome do produto' })
        if (!validade) return responderJSON(res, 400, { erro: 'Informe a validade' })
        if (Number.isNaN(preco) || preco < 0) return responderJSON(res, 400, { erro: 'Informe um preço válido' })
        if (!descricao) return responderJSON(res, 400, { erro: 'Informe a descrição' })

        const linhas = await executarQueryNeon(
            'INSERT INTO produto (nome, validade, preco, descricao) VALUES ($1, $2, $3, $4) RETURNING *',
            [nome, validade, preco, descricao]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao inserir produto no banco' })
        return responderJSON(res, 201, linhas[0])
    }

    const correspondenciaProduto = url.pathname.match(/^\/api\/produtos\/(\d+)$/)
    if (correspondenciaProduto && req.method === 'PUT') {
        let corpo
        try { corpo = await lerCorpo(req) }
        catch { return responderJSON(res, 400, { erro: 'JSON inválido' }) }

        const id = Number(correspondenciaProduto[1])
        const nome = String(corpo.nome || '').trim()
        const validade = String(corpo.validade || '').trim()
        const preco = Number(corpo.preco)
        const descricao = String(corpo.descricao || '').trim()

        if (!nome) return responderJSON(res, 400, { erro: 'Informe o nome do produto' })
        if (!validade) return responderJSON(res, 400, { erro: 'Informe a validade' })
        if (Number.isNaN(preco) || preco < 0) return responderJSON(res, 400, { erro: 'Informe um preço válido' })
        if (!descricao) return responderJSON(res, 400, { erro: 'Informe a descrição' })

        const linhas = await executarQueryNeon(
            'UPDATE produto SET nome = $1, validade = $2, preco = $3, descricao = $4 WHERE id_produto = $5 RETURNING *',
            [nome, validade, preco, descricao, id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao atualizar produto no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Produto não encontrado' })
        return responderJSON(res, 200, linhas[0])
    }

    if (correspondenciaProduto && req.method === 'DELETE') {
        const id = Number(correspondenciaProduto[1])
        const linhas = await executarQueryNeon(
            'DELETE FROM produto WHERE id_produto = $1 RETURNING *',
            [id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao excluir produto no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Produto não encontrado' })
        return responderJSON(res, 200, linhas[0])
    }

    // --- ARQUIVOS ESTÁTICOS ---
    if (req.method === 'GET') {
        const rota = arquivos[url.pathname]
        if (rota) {
            const candidatos = [
                path.join(__dirname, rota.arquivo),
                path.join(process.cwd(), rota.arquivo)
            ]
            const caminho = candidatos.find(p => fs.existsSync(p))
            if (!caminho) return responderJSON(res, 404, { erro: 'Arquivo não encontrado' })
            res.writeHead(200, { 'Content-Type': rota.tipo })
            return fs.createReadStream(caminho).pipe(res)
        }
    }

    return responderJSON(res, 404, { erro: 'Página ou rota não encontrada' })
})

if (require.main === module) {
    servidor.listen(PORTA, () => {
        console.log(`Loja do Zé rodando em http://localhost:${PORTA}`)
    })
}

module.exports = (req, res) => servidor.emit('request', req, res)