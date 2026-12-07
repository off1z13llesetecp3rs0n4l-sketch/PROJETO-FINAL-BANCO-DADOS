// Servidor da Loja do Zé: o navegador conversa com este servidor;
// somente este servidor conversa com o Neon.
require('dotenv').config({ quiet: true })
const http = require('http')
const fs = require('fs')
const path = require('path')
const { executarQueryNeon } = require('./script_db_quantum.js')

const PORTA = process.env.PORT || 3001
const LIMITE_TELEFONE = 20
const LIMITE_CPF = 20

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

function documentoClienteValido(valor) {
    const digitos = String(valor || '').replace(/\D/g, '')
    if (digitos.length === 11) {
        return cpfValido(valor)
    }
    if (digitos.length < 4 || digitos.length > 18) return false
    if (/^(\d)\1+$/.test(digitos)) return false
    return true
}

function telefoneClienteValido(valor) {
    const digitos = String(valor || '').replace(/\D/g, '')
    return digitos.length >= 4 && digitos.length <= 15
}

const arquivos = {
    '/': { arquivo: 'index.html', tipo: 'text/html; charset=utf-8' },
    '/index.html': { arquivo: 'index.html', tipo: 'text/html; charset=utf-8' },
    '/app.js': { arquivo: 'app.js', tipo: 'text/javascript; charset=utf-8' },
    '/style.css': { arquivo: 'style.css', tipo: 'text/css; charset=utf-8' },
    '/produtos.html': { arquivo: 'produtos.html', tipo: 'text/html; charset=utf-8' },
    '/produtos.js': { arquivo: 'produtos.js', tipo: 'text/javascript; charset=utf-8' },
    '/clientes.html': { arquivo: 'clientes.html', tipo: 'text/html; charset=utf-8' },
    '/clientes.js': { arquivo: 'clientes.js', tipo: 'text/javascript; charset=utf-8' }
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
            try {
                resolve(JSON.parse(corpo || '{}'))
            } catch (erro) {
                reject(erro)
            }
        })
        req.on('error', reject)
    })
}

async function lerJSONComSeguranca(req, res) {
    try {
        return await lerCorpo(req)
    } catch {
        responderJSON(res, 400, { erro: 'JSON inválido' })
        return null
    }
}

const servidor = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
    const caminhoUrl = url.pathname

    // --- ROTAS DE CATEGORIAS ---
    if (caminhoUrl === '/api/categorias' && req.method === 'GET') {
        const linhas = await executarQueryNeon('SELECT * FROM categoria ORDER BY id_categoria')
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao consultar o banco' })
        return responderJSON(res, 200, linhas)
    }

    if (caminhoUrl === '/api/categorias' && req.method === 'POST') {
        const corpo = await lerJSONComSeguranca(req, res)
        if (!corpo) return

        const descricao = String(corpo.descricao || '').trim()
        if (!descricao) return responderJSON(res, 400, { erro: 'Informe a descrição' })

        const linhas = await executarQueryNeon(
            'INSERT INTO categoria (descricao) VALUES ($1) RETURNING *',
            [descricao]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao inserir no banco' })
        return responderJSON(res, 201, linhas[0])
    }

    const correspondenciaCategoria = caminhoUrl.match(/^\/api\/categorias\/(\d+)$/)
    if (correspondenciaCategoria && req.method === 'PUT') {
        const corpo = await lerJSONComSeguranca(req, res)
        if (!corpo) return

        const id = Number(correspondenciaCategoria[1])
        const descricao = String(corpo.descricao || '').trim()
        if (!descricao) return responderJSON(res, 400, { erro: 'Informe a descrição' })

        const linhas = await executarQueryNeon(
            'UPDATE categoria SET descricao = $1 WHERE id_categoria = $2 RETURNING *',
            [descricao, id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao atualizar no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Categoria não encontrada' })
        return responderJSON(res, 200, linhas[0])
    }

    if (correspondenciaCategoria && req.method === 'DELETE') {
        const id = Number(correspondenciaCategoria[1])
        const linhas = await executarQueryNeon(
            'DELETE FROM categoria WHERE id_categoria = $1 RETURNING *',
            [id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao excluir no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Categoria não encontrada' })
        return responderJSON(res, 200, linhas[0])
    }

    // --- ROTAS DE PRODUTOS ---
    if (caminhoUrl === '/api/produtos' && req.method === 'GET') {
        const linhas = await executarQueryNeon(
            'SELECT id_produto, nome, validade, preco, descricao FROM produto ORDER BY id_produto DESC'
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao consultar os produtos' })
        return responderJSON(res, 200, linhas)
    }

    if (caminhoUrl === '/api/produtos' && req.method === 'POST') {
        const corpo = await lerJSONComSeguranca(req, res)
        if (!corpo) return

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

    const correspondenciaProduto = caminhoUrl.match(/^\/api\/produtos\/(\d+)$/)
    if (correspondenciaProduto && req.method === 'PUT') {
        const corpo = await lerJSONComSeguranca(req, res)
        if (!corpo) return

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

    // --- ROTAS DE CLIENTES ---
    if (caminhoUrl === '/api/clientes' && req.method === 'GET') {
        const linhas = await executarQueryNeon(
            'SELECT id_cliente, nome, email, telefone, cpf FROM cliente ORDER BY id_cliente DESC'
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao consultar os clientes' })
        return responderJSON(res, 200, linhas)
    }

    if (caminhoUrl === '/api/clientes' && req.method === 'POST') {
        const corpo = await lerJSONComSeguranca(req, res)
        if (!corpo) return

        const nome = String(corpo.nome || '').trim()
        const email = String(corpo.email || '').trim()
        const telefone = String(corpo.telefone || '').trim()
        const cpf = String(corpo.cpf || '').trim()

        if (!nome) return responderJSON(res, 400, { erro: 'Informe o nome do cliente' })
        if (!email) return responderJSON(res, 400, { erro: 'Informe o e-mail do cliente' })
        if (!telefone) return responderJSON(res, 400, { erro: 'Informe o telefone do cliente' })
        if (telefone.length > LIMITE_TELEFONE || !telefoneClienteValido(telefone)) {
            return responderJSON(res, 400, { erro: `Telefone inválido ou excede ${LIMITE_TELEFONE} caracteres` })
        }
        if (!cpf) return responderJSON(res, 400, { erro: 'Informe o CPF do cliente' })
        if (cpf.length > LIMITE_CPF) {
            return responderJSON(res, 400, { erro: `O CPF não pode exceder ${LIMITE_CPF} caracteres` })
        }
        if (!documentoClienteValido(cpf)) return responderJSON(res, 400, { erro: 'CPF ou documento inválido' })

        const linhas = await executarQueryNeon(
            'INSERT INTO cliente (nome, email, telefone, cpf) VALUES ($1, $2, $3, $4) RETURNING *',
            [nome, email, telefone, cpf]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao inserir cliente no banco' })
        return responderJSON(res, 201, linhas[0])
    }

    const correspondenciaCliente = caminhoUrl.match(/^\/api\/clientes\/(\d+)$/)
    if (correspondenciaCliente && req.method === 'PUT') {
        const corpo = await lerJSONComSeguranca(req, res)
        if (!corpo) return

        const id = Number(correspondenciaCliente[1])
        const nome = String(corpo.nome || '').trim()
        const email = String(corpo.email || '').trim()
        const telefone = String(corpo.telefone || '').trim()
        const cpf = String(corpo.cpf || '').trim()

        if (!nome) return responderJSON(res, 400, { erro: 'Informe o nome do cliente' })
        if (!email) return responderJSON(res, 400, { erro: 'Informe o e-mail do cliente' })
        if (!telefone) return responderJSON(res, 400, { erro: 'Informe o telefone do cliente' })
        if (telefone.length > LIMITE_TELEFONE || !telefoneClienteValido(telefone)) {
            return responderJSON(res, 400, { erro: `Telefone inválido ou excede ${LIMITE_TELEFONE} caracteres` })
        }
        if (!cpf) return responderJSON(res, 400, { erro: 'Informe o CPF do cliente' })
        if (cpf.length > LIMITE_CPF) {
            return responderJSON(res, 400, { erro: `O CPF não pode exceder ${LIMITE_CPF} caracteres` })
        }
        if (!documentoClienteValido(cpf)) return responderJSON(res, 400, { erro: 'CPF ou documento inválido' })

        const linhas = await executarQueryNeon(
            'UPDATE cliente SET nome = $1, email = $2, telefone = $3, cpf = $4 WHERE id_cliente = $5 RETURNING *',
            [nome, email, telefone, cpf, id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao atualizar cliente no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Cliente não encontrado' })
        return responderJSON(res, 200, linhas[0])
    }

    if (correspondenciaCliente && req.method === 'DELETE') {
        const id = Number(correspondenciaCliente[1])
        const linhas = await executarQueryNeon(
            'DELETE FROM cliente WHERE id_cliente = $1 RETURNING *',
            [id]
        )
        if (linhas === null) return responderJSON(res, 500, { erro: 'Falha ao excluir cliente no banco' })
        if (linhas.length === 0) return responderJSON(res, 404, { erro: 'Cliente não encontrado' })
        return responderJSON(res, 200, linhas[0])
    }

    // --- ARQUIVOS ESTÁTICOS ---
    if (req.method === 'GET') {
        const rota = arquivos[caminhoUrl]
        if (rota) {
            const candidatos = [
                path.join(__dirname, rota.arquivo),
                path.join(process.cwd(), rota.arquivo)
            ]
            const caminho = candidatos.find(p => fs.existsSync(p))
            if (!caminho) {
                return responderJSON(res, 404, { erro: 'Arquivo não encontrado' })
            }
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