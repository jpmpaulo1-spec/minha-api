const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

// Configurações essenciais
app.use(cors()); // Permite que o frontend (seu site) acesse esta API
app.use(express.json()); // Permite que a API entenda arquivos JSON

// Caminho do arquivo físico para persistência definitiva (salva no disco do servidor)
const filePath = path.join(__dirname, 'database.json');

// Funções para gerenciar o arquivo JSON persistente
function lerBanco() {
    try {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, JSON.stringify({ compras: {}, ciclos: {} }, null, 2));
        }
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (e) {
        return { compras: {}, ciclos: {} };
    }
}

function salvarBanco(dados) {
    fs.writeFileSync(filePath, JSON.stringify(dados, null, 2));
}

// ==========================================
// ROTAS DA API
// ==========================================

// 1. Rota para LER o histórico de compras do usuário (ou consolidado para o Admin)
app.get('/api/historico_compras', (req, res) => {
    const db = lerBanco();
    const usuario = req.query.user; 

    if (usuario && (usuario.toLowerCase() === 'admin' || usuario.toLowerCase().includes('admin'))) {
        let todasAsCompras = [];
        for (let u in db.compras) {
            if (Array.isArray(db.compras[u])) {
                db.compras[u].forEach(compra => {
                    todasAsCompras.push({ usuario: u, ...compra });
                });
            }
        }
        return res.json(todasAsCompras);
    }

    const historico = db.compras[usuario] || []; 
    res.json(historico);
});

// 2. Rota para SALVAR o histórico de compras
app.post('/api/historico_compras', (req, res) => {
    const { usuario, dados } = req.body; 
    let db = lerBanco();
    db.compras[usuario] = dados; 
    salvarBanco(db);
    res.json({ mensagem: "Histórico salvo com sucesso!" });
});

// 3. Rota para LER o ciclo atual
app.get('/api/ciclo', (req, res) => {
    const db = lerBanco();
    const usuario = req.query.user;
    const ciclo = db.ciclos[usuario] || 0;
    res.json({ ciclo_atual: ciclo });
});

// 4. Rota para SALVAR o ciclo atual
app.post('/api/ciclo', (req, res) => {
    const { usuario, valor } = req.body;
    let db = lerBanco();
    db.ciclos[usuario] = valor;
    salvarBanco(db);
    res.json({ mensagem: "Ciclo atualizado!" });
});

// 5. Rota para LIMPAR o histórico
app.post('/api/limpar_historico', (req, res) => {
    const { usuario } = req.body;
    let db = lerBanco();
    delete db.compras[usuario];
    delete db.ciclos[usuario];
    salvarBanco(db);
    res.json({ mensagem: "Histórico apagado!" });
});

// ==========================================
// INICIANDO O SERVIDOR
// ==========================================
const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
    console.log(`✅ API rodando perfeitamente em http://localhost:${PORTA}`);
});