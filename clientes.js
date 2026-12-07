const lista = document.getElementById('lista-clientes')
const formulario = document.getElementById('form-cliente')
const campoNome = document.getElementById('nome')
const campoEmail = document.getElementById('email')
const seletorPaisTelefone = document.getElementById('pais-telefone')
const campoTelefone = document.getElementById('telefone')
const seletorPaisCpf = document.getElementById('pais-cpf')
const campoCpf = document.getElementById('cpf')
const avisoTelefone = document.getElementById('aviso-telefone')
const avisoCpf = document.getElementById('aviso-cpf')
const mensagem = document.getElementById('mensagem')

const LIMITE_GERAL_TELEFONE = 20
const LIMITE_GERAL_CPF = 20

// Lista completa de países/territórios (ISO 3166-1) com nomes em português,
// código telefônico (DDI), máximo de dígitos do telefone e máximo de dígitos do documento.
const PAISES_MUNDO = [
    ['BR', 'Brasil', '+55', 11, 11, 'CPF'],
    ['AF', 'Afeganistão', '+93', 9, 10, 'ID'],
    ['ZA', 'África do Sul', '+27', 9, 13, 'ID'],
    ['AL', 'Albânia', '+355', 9, 10, 'ID'],
    ['DE', 'Alemanha', '+49', 11, 11, 'ID'],
    ['AD', 'Andorra', '+376', 6, 9, 'ID'],
    ['AO', 'Angola', '+244', 9, 14, 'BI'],
    ['AI', 'Anguilla', '+1-264', 10, 10, 'ID'],
    ['AQ', 'Antártida', '+672', 6, 10, 'ID'],
    ['AG', 'Antígua e Barbuda', '+1-268', 10, 10, 'ID'],
    ['SA', 'Arábia Saudita', '+966', 9, 10, 'ID'],
    ['DZ', 'Argélia', '+213', 9, 12, 'ID'],
    ['AR', 'Argentina', '+54', 10, 8, 'DNI'],
    ['AM', 'Armênia', '+374', 8, 9, 'ID'],
    ['AW', 'Aruba', '+297', 7, 9, 'ID'],
    ['AU', 'Austrália', '+61', 9, 11, 'TFN'],
    ['AT', 'Áustria', '+43', 11, 9, 'ID'],
    ['AZ', 'Azerbaijão', '+994', 9, 10, 'ID'],
    ['BS', 'Bahamas', '+1-242', 10, 10, 'ID'],
    ['BH', 'Bahrein', '+973', 8, 9, 'ID'],
    ['BD', 'Bangladesh', '+880', 10, 13, 'NID'],
    ['BB', 'Barbados', '+1-246', 10, 10, 'ID'],
    ['BE', 'Bélgica', '+32', 9, 11, 'ID'],
    ['BZ', 'Belize', '+501', 7, 10, 'ID'],
    ['BJ', 'Benin', '+229', 8, 10, 'ID'],
    ['BM', 'Bermudas', '+1-441', 10, 10, 'ID'],
    ['BY', 'Bielorrússia', '+375', 9, 14, 'ID'],
    ['BO', 'Bolívia', '+591', 8, 9, 'CI'],
    ['BA', 'Bósnia e Herzegovina', '+387', 8, 13, 'ID'],
    ['BW', 'Botsuana', '+267', 8, 9, 'ID'],
    ['BN', 'Brunei', '+673', 7, 8, 'ID'],
    ['BG', 'Bulgária', '+359', 9, 10, 'EGN'],
    ['BF', 'Burkina Faso', '+226', 8, 10, 'ID'],
    ['BI', 'Burundi', '+257', 8, 10, 'ID'],
    ['BT', 'Butão', '+975', 8, 11, 'ID'],
    ['CV', 'Cabo Verde', '+238', 7, 9, 'ID'],
    ['CM', 'Camarões', '+237', 9, 10, 'ID'],
    ['KH', 'Camboja', '+855', 9, 9, 'ID'],
    ['CA', 'Canadá', '+1', 10, 9, 'SIN'],
    ['QA', 'Catar', '+974', 8, 11, 'ID'],
    ['KZ', 'Cazaquistão', '+7', 10, 12, 'IIN'],
    ['TD', 'Chade', '+235', 8, 10, 'ID'],
    ['CL', 'Chile', '+56', 9, 9, 'RUT'],
    ['CN', 'China', '+86', 11, 18, 'ID'],
    ['CY', 'Chipre', '+357', 8, 9, 'ID'],
    ['VA', 'Cidade do Vaticano', '+39', 10, 11, 'ID'],
    ['CO', 'Colômbia', '+57', 10, 10, 'CC'],
    ['KM', 'Comores', '+269', 7, 10, 'ID'],
    ['CG', 'Congo', '+242', 9, 10, 'ID'],
    ['CD', 'Congo (RDC)', '+243', 9, 10, 'ID'],
    ['KP', 'Coreia do Norte', '+850', 10, 11, 'ID'],
    ['KR', 'Coreia do Sul', '+82', 10, 13, 'RRN'],
    ['CI', 'Costa do Marfim', '+225', 10, 10, 'ID'],
    ['CR', 'Costa Rica', '+506', 8, 9, 'ID'],
    ['HR', 'Croácia', '+385', 9, 11, 'OIB'],
    ['CU', 'Cuba', '+53', 8, 11, 'CI'],
    ['CW', 'Curaçao', '+599', 8, 10, 'ID'],
    ['DK', 'Dinamarca', '+45', 8, 10, 'CPR'],
    ['DJ', 'Djibuti', '+253', 8, 10, 'ID'],
    ['DM', 'Dominica', '+1-767', 10, 10, 'ID'],
    ['EG', 'Egito', '+20', 10, 14, 'ID'],
    ['SV', 'El Salvador', '+503', 8, 9, 'DUI'],
    ['AE', 'Emirados Árabes Unidos', '+971', 9, 15, 'EID'],
    ['EC', 'Equador', '+593', 9, 10, 'CI'],
    ['ER', 'Eritreia', '+291', 7, 10, 'ID'],
    ['SK', 'Eslováquia', '+421', 9, 10, 'ID'],
    ['SI', 'Eslovênia', '+386', 8, 9, 'ID'],
    ['ES', 'Espanha', '+34', 9, 9, 'DNI'],
    ['SZ', 'Essuatíni', '+268', 8, 13, 'ID'],
    ['US', 'Estados Unidos', '+1', 10, 9, 'SSN'],
    ['EE', 'Estônia', '+372', 8, 11, 'ID'],
    ['ET', 'Etiópia', '+251', 9, 10, 'ID'],
    ['FJ', 'Fiji', '+679', 7, 9, 'ID'],
    ['PH', 'Filipinas', '+63', 10, 12, 'ID'],
    ['FI', 'Finlândia', '+358', 10, 11, 'HETU'],
    ['FR', 'França', '+33', 9, 13, 'ID'],
    ['GA', 'Gabão', '+241', 8, 10, 'ID'],
    ['GM', 'Gâmbia', '+220', 7, 10, 'ID'],
    ['GH', 'Gana', '+233', 9, 11, 'ID'],
    ['GE', 'Geórgia', '+995', 9, 11, 'ID'],
    ['GI', 'Gibraltar', '+350', 8, 9, 'ID'],
    ['GD', 'Granada', '+1-473', 10, 10, 'ID'],
    ['GR', 'Grécia', '+30', 10, 9, 'AFM'],
    ['GL', 'Groenlândia', '+299', 6, 10, 'ID'],
    ['GP', 'Guadalupe', '+590', 9, 13, 'ID'],
    ['GU', 'Guam', '+1-671', 10, 10, 'ID'],
    ['GT', 'Guatemala', '+502', 8, 13, 'DPI'],
    ['GG', 'Guernsey', '+44-1481', 10, 9, 'NINO'],
    ['GY', 'Guiana', '+592', 7, 9, 'ID'],
    ['GF', 'Guiana Francesa', '+594', 9, 13, 'ID'],
    ['GN', 'Guiné', '+224', 9, 10, 'ID'],
    ['GW', 'Guiné-Bissau', '+245', 7, 10, 'ID'],
    ['GQ', 'Guiné Equatorial', '+240', 9, 9, 'DIP'],
    ['HT', 'Haiti', '+509', 8, 10, 'ID'],
    ['HN', 'Honduras', '+504', 8, 13, 'DNI'],
    ['HK', 'Hong Kong', '+852', 8, 8, 'HKID'],
    ['HU', 'Hungria', '+36', 9, 11, 'ID'],
    ['YE', 'Iêmen', '+967', 9, 10, 'ID'],
    ['KY', 'Ilhas Cayman', '+1-345', 10, 10, 'ID'],
    ['CK', 'Ilhas Cook', '+682', 5, 8, 'ID'],
    ['FO', 'Ilhas Faroe', '+298', 6, 9, 'ID'],
    ['FK', 'Ilhas Malvinas', '+500', 5, 8, 'ID'],
    ['MP', 'Ilhas Marianas do Norte', '+1-670', 10, 10, 'ID'],
    ['MH', 'Ilhas Marshall', '+692', 7, 9, 'ID'],
    ['SB', 'Ilhas Salomão', '+677', 7, 8, 'ID'],
    ['TC', 'Ilhas Turcas e Caicos', '+1-649', 10, 10, 'ID'],
    ['VI', 'Ilhas Virgens Americanas', '+1-340', 10, 9, 'SSN'],
    ['VG', 'Ilhas Virgens Britânicas', '+1-284', 10, 10, 'ID'],
    ['IN', 'Índia', '+91', 10, 12, 'AADHAAR'],
    ['ID', 'Indonésia', '+62', 11, 16, 'NIK'],
    ['IR', 'Irã', '+98', 10, 10, 'ID'],
    ['IQ', 'Iraque', '+964', 10, 12, 'ID'],
    ['IE', 'Irlanda', '+353', 9, 9, 'PPS'],
    ['IS', 'Islândia', '+354', 7, 10, 'KT'],
    ['IL', 'Israel', '+972', 9, 9, 'ID'],
    ['IT', 'Itália', '+39', 10, 16, 'CF'],
    ['JM', 'Jamaica', '+1-876', 10, 9, 'TRN'],
    ['JP', 'Japão', '+81', 10, 12, 'MYNUM'],
    ['JE', 'Jersey', '+44-1534', 10, 9, 'NINO'],
    ['JO', 'Jordânia', '+962', 9, 10, 'ID'],
    ['KI', 'Kiribati', '+686', 8, 8, 'ID'],
    ['XK', 'Kosovo', '+383', 8, 10, 'ID'],
    ['KW', 'Kuwait', '+965', 8, 12, 'CIVIL'],
    ['LA', 'Laos', '+856', 10, 10, 'ID'],
    ['LS', 'Lesoto', '+266', 8, 10, 'ID'],
    ['LV', 'Letônia', '+371', 8, 11, 'ID'],
    ['LB', 'Líbano', '+961', 8, 10, 'ID'],
    ['LR', 'Libéria', '+231', 9, 10, 'ID'],
    ['LY', 'Líbia', '+218', 10, 12, 'ID'],
    ['LI', 'Liechtenstein', '+423', 7, 9, 'ID'],
    ['LT', 'Lituânia', '+370', 8, 11, 'ID'],
    ['LU', 'Luxemburgo', '+352', 9, 11, 'ID'],
    ['MO', 'Macau', '+853', 8, 8, 'BIR'],
    ['MK', 'Macedônia do Norte', '+389', 8, 13, 'ID'],
    ['MG', 'Madagascar', '+261', 9, 12, 'CIN'],
    ['MY', 'Malásia', '+60', 10, 12, 'MYKAD'],
    ['MW', 'Malawi', '+265', 9, 8, 'ID'],
    ['MV', 'Maldivas', '+960', 7, 7, 'ID'],
    ['ML', 'Mali', '+223', 8, 10, 'ID'],
    ['MT', 'Malta', '+356', 8, 8, 'ID'],
    ['MA', 'Marrocos', '+212', 9, 8, 'CIN'],
    ['MQ', 'Martinica', '+596', 9, 13, 'ID'],
    ['MU', 'Maurício', '+230', 8, 14, 'NID'],
    ['MR', 'Mauritânia', '+222', 8, 10, 'NNI'],
    ['YT', 'Mayotte', '+262', 9, 13, 'ID'],
    ['MX', 'México', '+52', 10, 18, 'CURP'],
    ['FM', 'Micronésia', '+691', 7, 9, 'ID'],
    ['MZ', 'Moçambique', '+258', 9, 12, 'BI'],
    ['MD', 'Moldávia', '+373', 8, 13, 'IDNP'],
    ['MC', 'Mônaco', '+377', 8, 10, 'ID'],
    ['MN', 'Mongólia', '+976', 8, 10, 'ID'],
    ['ME', 'Montenegro', '+382', 8, 13, 'ID'],
    ['MS', 'Montserrat', '+1-664', 10, 10, 'ID'],
    ['MM', 'Mianmar', '+95', 9, 11, 'NRC'],
    ['NA', 'Namíbia', '+264', 9, 11, 'ID'],
    ['NR', 'Nauru', '+674', 7, 8, 'ID'],
    ['NP', 'Nepal', '+977', 10, 11, 'CIT'],
    ['NI', 'Nicarágua', '+505', 8, 14, 'ID'],
    ['NE', 'Níger', '+227', 8, 10, 'ID'],
    ['NG', 'Nigéria', '+234', 10, 11, 'NIN'],
    ['NU', 'Niue', '+683', 4, 8, 'ID'],
    ['NO', 'Noruega', '+47', 8, 11, 'FNR'],
    ['NC', 'Nova Caledônia', '+687', 6, 9, 'ID'],
    ['NZ', 'Nova Zelândia', '+64', 10, 9, 'IRD'],
    ['OM', 'Omã', '+968', 8, 8, 'ID'],
    ['NL', 'Países Baixos', '+31', 9, 9, 'BSN'],
    ['PW', 'Palau', '+680', 7, 9, 'ID'],
    ['PA', 'Panamá', '+507', 8, 11, 'CIP'],
    ['PG', 'Papua-Nova Guiné', '+675', 8, 9, 'ID'],
    ['PK', 'Paquistão', '+92', 10, 13, 'CNIC'],
    ['PY', 'Paraguai', '+595', 9, 8, 'CI'],
    ['PE', 'Peru', '+51', 9, 8, 'DNI'],
    ['PF', 'Polinésia Francesa', '+689', 8, 10, 'ID'],
    ['PL', 'Polônia', '+48', 9, 11, 'PESEL'],
    ['PR', 'Porto Rico', '+1-787', 10, 9, 'SSN'],
    ['PT', 'Portugal', '+351', 9, 9, 'NIF'],
    ['KE', 'Quênia', '+254', 9, 8, 'ID'],
    ['KG', 'Quirguistão', '+996', 9, 14, 'ID'],
    ['GB', 'Reino Unido', '+44', 10, 9, 'NINO'],
    ['CF', 'República Centro-Africana', '+236', 8, 10, 'ID'],
    ['DO', 'República Dominicana', '+1-809', 10, 11, 'CED'],
    ['CZ', 'República Tcheca', '+420', 9, 10, 'ID'],
    ['RE', 'Reunião', '+262', 9, 13, 'ID'],
    ['RO', 'Romênia', '+40', 9, 13, 'CNP'],
    ['RW', 'Ruanda', '+250', 9, 16, 'NID'],
    ['RU', 'Rússia', '+7', 10, 10, 'ID'],
    ['EH', 'Saara Ocidental', '+212', 9, 8, 'CIN'],
    ['WS', 'Samoa', '+685', 7, 9, 'ID'],
    ['AS', 'Samoa Americana', '+1-684', 10, 10, 'ID'],
    ['SM', 'San Marino', '+378', 10, 8, 'ID'],
    ['SH', 'Santa Helena', '+290', 4, 9, 'ID'],
    ['LC', 'Santa Lúcia', '+1-758', 10, 10, 'ID'],
    ['BL', 'São Bartolomeu', '+590', 9, 13, 'ID'],
    ['KN', 'São Cristóvão e Névis', '+1-869', 10, 10, 'ID'],
    ['MF', 'São Martinho', '+590', 9, 13, 'ID'],
    ['PM', 'São Pedro e Miquelão', '+508', 6, 10, 'ID'],
    ['VC', 'São Vicente e Granadinas', '+1-784', 10, 10, 'ID'],
    ['SN', 'Senegal', '+221', 9, 13, 'NIN'],
    ['SL', 'Serra Leoa', '+232', 8, 8, 'NIN'],
    ['RS', 'Sérvia', '+381', 9, 13, 'JMBG'],
    ['SG', 'Singapura', '+65', 8, 9, 'NRIC'],
    ['SX', 'Sint Maarten', '+1-721', 10, 10, 'ID'],
    ['SY', 'Síria', '+963', 9, 11, 'ID'],
    ['SO', 'Somália', '+252', 8, 10, 'ID'],
    ['LK', 'Sri Lanka', '+94', 9, 12, 'NIC'],
    ['SD', 'Sudão', '+249', 9, 11, 'ID'],
    ['SS', 'Sudão do Sul', '+211', 9, 10, 'ID'],
    ['SE', 'Suécia', '+46', 9, 12, 'PNR'],
    ['CH', 'Suíça', '+41', 9, 12, 'AHV'],
    ['SR', 'Suriname', '+597', 7, 9, 'ID'],
    ['SJ', 'Svalbard e Jan Mayen', '+47', 8, 11, 'FNR'],
    ['TJ', 'Tajiquistão', '+992', 9, 9, 'ID'],
    ['TH', 'Tailândia', '+66', 9, 13, 'CID'],
    ['TW', 'Taiwan', '+886', 9, 10, 'ID'],
    ['TZ', 'Tanzânia', '+255', 9, 12, 'NIDA'],
    ['TF', 'Terras Austrais Francesas', '+262', 9, 10, 'ID'],
    ['IO', 'Território Britânico do Oceano Índico', '+246', 7, 10, 'ID'],
    ['PS', 'Territórios Palestinos', '+970', 9, 9, 'ID'],
    ['TL', 'Timor-Leste', '+670', 7, 10, 'ID'],
    ['TG', 'Togo', '+228', 8, 10, 'ID'],
    ['TK', 'Tokelau', '+690', 4, 8, 'ID'],
    ['TO', 'Tonga', '+676', 7, 8, 'ID'],
    ['TT', 'Trindade e Tobago', '+1-868', 10, 11, 'ID'],
    ['TN', 'Tunísia', '+216', 8, 8, 'CIN'],
    ['TM', 'Turcomenistão', '+993', 8, 12, 'ID'],
    ['TR', 'Turquia', '+90', 10, 11, 'TCKN'],
    ['TV', 'Tuvalu', '+688', 5, 8, 'ID'],
    ['UA', 'Ucrânia', '+380', 9, 10, 'RNOKPP'],
    ['UG', 'Uganda', '+256', 9, 14, 'NIN'],
    ['UY', 'Uruguai', '+598', 8, 8, 'CI'],
    ['UZ', 'Uzbequistão', '+998', 9, 14, 'PINFL'],
    ['VU', 'Vanuatu', '+678', 7, 9, 'ID'],
    ['VE', 'Venezuela', '+58', 10, 9, 'CI'],
    ['VN', 'Vietnã', '+84', 10, 12, 'CCCD'],
    ['WF', 'Wallis e Futuna', '+681', 6, 10, 'ID'],
    ['ZM', 'Zâmbia', '+260', 9, 11, 'NRC'],
    ['ZW', 'Zimbábue', '+263', 9, 11, 'ID']
]

const MAPA_PAISES = Object.fromEntries(
    PAISES_MUNDO.map(([codigo, nome, ddi, telMax, docMax, docRotulo]) => [
        codigo,
        { codigo, nome, ddi, telMax, docMax, docRotulo }
    ])
)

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

function obterPais(codigo) {
    return MAPA_PAISES[codigo] || MAPA_PAISES.BR
}

function limiteCaracteresTelefone(codigoPais) {
    const pais = obterPais(codigoPais)
    return Math.min(LIMITE_GERAL_TELEFONE, Math.max(pais.telMax + 4, 8))
}

function limiteCaracteresDocumento(codigoPais) {
    const pais = obterPais(codigoPais)
    return Math.min(LIMITE_GERAL_CPF, Math.max(pais.docMax + 3, 6))
}

function preencherSelectPaises(selectEl, modo = 'telefone', selecionado = 'BR') {
    if (!selectEl) return
    selectEl.innerHTML = ''
    for (const item of PAISES_MUNDO) {
        const pais = obterPais(item[0])
        const opt = document.createElement('option')
        opt.value = pais.codigo
        if (modo === 'telefone') {
            opt.textContent = `${pais.nome} (${pais.ddi}) — máx. ${limiteCaracteresTelefone(pais.codigo)} car.`
        } else {
            opt.textContent = `${pais.nome} (${pais.docRotulo}) — máx. ${limiteCaracteresDocumento(pais.codigo)} car.`
        }
        if (pais.codigo === selecionado) opt.selected = true
        selectEl.appendChild(opt)
    }
}

function formatarTelefone(valor, codigoPais = 'BR') {
    const pais = obterPais(codigoPais)
    const limiteChar = limiteCaracteresTelefone(codigoPais)
    const digitos = String(valor || '').replace(/\D/g, '').slice(0, pais.telMax)

    if (!digitos) return ''

    if (codigoPais === 'BR') {
        let out = ''
        if (digitos.length > 0) out = `(${digitos.slice(0, 2)}`
        if (digitos.length >= 3) out += `) `
        if (digitos.length > 2) {
            const meio = digitos.length > 10 ? digitos.slice(2, 7) : digitos.slice(2, 6)
            const fim = digitos.length > 10 ? digitos.slice(7, 11) : digitos.slice(6, 10)
            out += meio
            if (fim.length > 0) out += `-${fim}`
        }
        return out.slice(0, limiteChar)
    }

    if (codigoPais === 'US' || codigoPais === 'CA') {
        let out = ''
        if (digitos.length > 0) out = `(${digitos.slice(0, 3)}`
        if (digitos.length >= 4) out += `) ${digitos.slice(3, 6)}`
        if (digitos.length >= 7) out += `-${digitos.slice(6, 10)}`
        return out.slice(0, limiteChar)
    }

    if (digitos.length <= 4) return digitos.slice(0, limiteChar)
    if (digitos.length <= 8) return `${digitos.slice(0, 4)}-${digitos.slice(4)}`.slice(0, limiteChar)
    return `${digitos.slice(0, 5)}-${digitos.slice(5)}`.slice(0, limiteChar)
}

function formatarDocumento(valor, codigoPais = 'BR') {
    const pais = obterPais(codigoPais)
    const limiteChar = limiteCaracteresDocumento(codigoPais)
    const digitos = String(valor || '').replace(/\D/g, '').slice(0, pais.docMax)

    if (!digitos) return ''

    if (codigoPais === 'BR') {
        let out = digitos
        if (digitos.length > 3) out = `${digitos.slice(0, 3)}.${digitos.slice(3)}`
        if (digitos.length > 6) out = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`
        if (digitos.length > 9) {
            out = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9, 11)}`
        }
        return out.slice(0, limiteChar)
    }

    if (codigoPais === 'US') {
        let out = digitos.slice(0, 3)
        if (digitos.length > 3) out += `-${digitos.slice(3, 5)}`
        if (digitos.length > 5) out += `-${digitos.slice(5, 9)}`
        return out.slice(0, limiteChar)
    }

    if (codigoPais === 'AR') {
        let out = digitos.slice(0, 2)
        if (digitos.length > 2) out += `.${digitos.slice(2, 5)}`
        if (digitos.length > 5) out += `.${digitos.slice(5, 8)}`
        return out.slice(0, limiteChar)
    }

    return digitos.slice(0, limiteChar)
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

function documentoValido(valor, codigoPais = 'BR') {
    const pais = obterPais(codigoPais)
    const digitos = String(valor || '').replace(/\D/g, '')
    if (codigoPais === 'BR') return cpfValido(valor)
    if (!digitos.length) return false
    if (/^(\d)\1+$/.test(digitos)) return false
    return digitos.length === pais.docMax
}

function atualizarAvisoTelefone(valor, codigoPais = 'BR', destino = avisoTelefone) {
    if (!destino) return
    const pais = obterPais(codigoPais)
    const limiteChar = limiteCaracteresTelefone(codigoPais)
    const texto = String(valor || '')

    if (texto.length >= limiteChar) {
        destino.textContent = `O telefone para ${pais.nome} não pode exceder ${limiteChar} caracteres (máx. ${pais.telMax} dígitos).`
        destino.className = 'mensagem mensagem-erro'
    } else {
        destino.textContent = ''
        destino.className = 'mensagem'
    }
}

function atualizarAvisoDocumento(valor, codigoPais = 'BR', destino = avisoCpf) {
    if (!destino) return
    const pais = obterPais(codigoPais)
    const limiteChar = limiteCaracteresDocumento(codigoPais)
    const texto = String(valor || '').trim()
    const digitos = texto.replace(/\D/g, '')

    if (!texto) {
        destino.textContent = ''
        destino.className = 'mensagem'
        return
    }
    if (texto.length >= limiteChar) {
        destino.textContent = `O ${pais.docRotulo} (${pais.nome}) não pode exceder ${limiteChar} caracteres (máx. ${pais.docMax} dígitos).`
        destino.className = 'mensagem mensagem-erro'
        return
    }
    if (digitos.length === pais.docMax && !documentoValido(texto, codigoPais)) {
        destino.textContent = `${pais.docRotulo} inválido para ${pais.nome}.`
        destino.className = 'mensagem mensagem-erro'
    } else {
        destino.textContent = ''
        destino.className = 'mensagem'
    }
}

function validarCamposCliente({ nome, email, telefone, paisTelefone = 'BR', cpf, paisCpf = 'BR' }) {
    const paisTel = obterPais(paisTelefone)
    const paisDoc = obterPais(paisCpf)
    const limiteTel = limiteCaracteresTelefone(paisTelefone)
    const limiteDoc = limiteCaracteresDocumento(paisCpf)

    const nomeLimpo = String(nome || '').trim()
    const emailLimpo = String(email || '').trim()
    const telefoneFormatado = formatarTelefone(telefone, paisTelefone)
    const cpfFormatado = formatarDocumento(cpf, paisCpf)

    if (!nomeLimpo) return { erro: 'Informe o nome do cliente.' }
    if (!emailLimpo) return { erro: 'Informe o e-mail do cliente.' }
    if (!telefoneFormatado) return { erro: 'Informe o telefone do cliente.' }
    if (telefoneFormatado.length > limiteTel) {
        return { erro: `O telefone para ${paisTel.nome} não pode exceder ${limiteTel} caracteres.` }
    }
    if (!cpfFormatado) return { erro: `Informe o ${paisDoc.docRotulo} do cliente.` }
    if (cpfFormatado.length > limiteDoc) {
        return { erro: `O ${paisDoc.docRotulo} para ${paisDoc.nome} não pode exceder ${limiteDoc} caracteres.` }
    }
    if (!documentoValido(cpfFormatado, paisCpf)) {
        return { erro: `Informe um ${paisDoc.docRotulo} válido para ${paisDoc.nome}.` }
    }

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
        <span>Telefone: ${escaparHTML(cliente.telefone)}</span><br>
        <span>CPF/Doc: ${escaparHTML(cliente.cpf)}</span>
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

    const selectPaisTel = document.createElement('select')
    selectPaisTel.className = 'seletor-pais'
    preencherSelectPaises(selectPaisTel, 'telefone', 'BR')

    const inputTelefone = document.createElement('input')
    inputTelefone.type = 'text'
    inputTelefone.maxLength = limiteCaracteresTelefone(selectPaisTel.value)
    inputTelefone.value = formatarTelefone(cliente.telefone || '', selectPaisTel.value)
    inputTelefone.className = 'input-edicao'
    inputTelefone.placeholder = `Telefone (máx. ${inputTelefone.maxLength})`

    const avisoEdicaoTelefone = document.createElement('small')
    avisoEdicaoTelefone.className = 'mensagem'
    atualizarAvisoTelefone(inputTelefone.value, selectPaisTel.value, avisoEdicaoTelefone)

    selectPaisTel.addEventListener('change', () => {
        inputTelefone.maxLength = limiteCaracteresTelefone(selectPaisTel.value)
        inputTelefone.placeholder = `Telefone (máx. ${inputTelefone.maxLength})`
        inputTelefone.value = formatarTelefone(inputTelefone.value, selectPaisTel.value)
        atualizarAvisoTelefone(inputTelefone.value, selectPaisTel.value, avisoEdicaoTelefone)
    })

    inputTelefone.addEventListener('input', () => {
        inputTelefone.value = formatarTelefone(inputTelefone.value, selectPaisTel.value)
        atualizarAvisoTelefone(inputTelefone.value, selectPaisTel.value, avisoEdicaoTelefone)
    })

    const selectPaisDoc = document.createElement('select')
    selectPaisDoc.className = 'seletor-pais'
    preencherSelectPaises(selectPaisDoc, 'documento', 'BR')

    const inputCpf = document.createElement('input')
    inputCpf.type = 'text'
    inputCpf.maxLength = limiteCaracteresDocumento(selectPaisDoc.value)
    inputCpf.value = formatarDocumento(cliente.cpf || '', selectPaisDoc.value)
    inputCpf.className = 'input-edicao'
    inputCpf.placeholder = `CPF/Doc (máx. ${inputCpf.maxLength})`

    const avisoEdicaoCpf = document.createElement('small')
    avisoEdicaoCpf.className = 'mensagem'
    atualizarAvisoDocumento(inputCpf.value, selectPaisDoc.value, avisoEdicaoCpf)

    selectPaisDoc.addEventListener('change', () => {
        const regraDoc = obterPais(selectPaisDoc.value)
        inputCpf.maxLength = limiteCaracteresDocumento(selectPaisDoc.value)
        inputCpf.placeholder = `${regraDoc.docRotulo} (máx. ${inputCpf.maxLength})`
        inputCpf.value = formatarDocumento(inputCpf.value, selectPaisDoc.value)
        atualizarAvisoDocumento(inputCpf.value, selectPaisDoc.value, avisoEdicaoCpf)
    })

    inputCpf.addEventListener('input', () => {
        inputCpf.value = formatarDocumento(inputCpf.value, selectPaisDoc.value)
        atualizarAvisoDocumento(inputCpf.value, selectPaisDoc.value, avisoEdicaoCpf)
    })

    const salvarEdicao = () => {
        editarCliente(cliente.id_cliente, {
            nome: inputNome.value,
            email: inputEmail.value,
            telefone: inputTelefone.value,
            paisTelefone: selectPaisTel.value,
            cpf: inputCpf.value,
            paisCpf: selectPaisDoc.value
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
    item.append(
        inputNome,
        inputEmail,
        selectPaisTel,
        inputTelefone,
        avisoEdicaoTelefone,
        selectPaisDoc,
        inputCpf,
        avisoEdicaoCpf,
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

function sincronizarRegrasPais() {
    const codTel = seletorPaisTelefone?.value || 'BR'
    const codDoc = seletorPaisCpf?.value || 'BR'
    const paisTel = obterPais(codTel)
    const paisDoc = obterPais(codDoc)
    const limiteTel = limiteCaracteresTelefone(codTel)
    const limiteDoc = limiteCaracteresDocumento(codDoc)

    if (campoTelefone) {
        campoTelefone.maxLength = limiteTel
        campoTelefone.placeholder = `Telefone ${paisTel.ddi} (máx. ${limiteTel} car.)`
        campoTelefone.value = formatarTelefone(campoTelefone.value, codTel)
        atualizarAvisoTelefone(campoTelefone.value, codTel, avisoTelefone)
    }

    if (campoCpf) {
        campoCpf.maxLength = limiteDoc
        campoCpf.placeholder = `${paisDoc.docRotulo} — ${paisDoc.nome} (máx. ${limiteDoc} car.)`
        campoCpf.value = formatarDocumento(campoCpf.value, codDoc)
        atualizarAvisoDocumento(campoCpf.value, codDoc, avisoCpf)
    }
}

seletorPaisTelefone?.addEventListener('change', sincronizarRegrasPais)
seletorPaisCpf?.addEventListener('change', sincronizarRegrasPais)

if (campoTelefone) {
    campoTelefone.addEventListener('input', () => {
        const codTel = seletorPaisTelefone?.value || 'BR'
        campoTelefone.value = formatarTelefone(campoTelefone.value, codTel)
        atualizarAvisoTelefone(campoTelefone.value, codTel, avisoTelefone)
    })
}

if (campoCpf) {
    campoCpf.addEventListener('input', () => {
        const codDoc = seletorPaisCpf?.value || 'BR'
        campoCpf.value = formatarDocumento(campoCpf.value, codDoc)
        atualizarAvisoDocumento(campoCpf.value, codDoc, avisoCpf)
    })
}

if (formulario) {
    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault()
        const validacao = validarCamposCliente({
            nome: campoNome?.value,
            email: campoEmail?.value,
            telefone: campoTelefone?.value,
            paisTelefone: seletorPaisTelefone?.value || 'BR',
            cpf: campoCpf?.value,
            paisCpf: seletorPaisCpf?.value || 'BR'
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
            sincronizarRegrasPais()
            await carregarClientes()
        } catch (erro) {
            mostrarMensagem(`Erro: ${erro.message}`, 'erro')
        }
    })

    formulario.addEventListener('reset', () => {
        setTimeout(() => sincronizarRegrasPais(), 0)
        mostrarMensagem('')
    })
}

function mostrarMensagem(texto, tipo = 'sucesso') {
    if (!mensagem) return
    mensagem.textContent = texto
    mensagem.className = texto ? `mensagem mensagem-${tipo}` : 'mensagem'
}

preencherSelectPaises(seletorPaisTelefone, 'telefone', 'BR')
preencherSelectPaises(seletorPaisCpf, 'documento', 'BR')
sincronizarRegrasPais()
carregarClientes()