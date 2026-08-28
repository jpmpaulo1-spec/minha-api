const express = require('express');
const cors = require('cors');

const app = express();

// Configurações essenciais
app.use(cors()); // Permite que o frontend (seu site) acesse esta API
app.use(express.json()); // Permite que a API entenda arquivos JSON

// Simulando um banco de dados (Em memória)
const bancoDeDadosCompras = {};
const bancoDeDadosCiclo = {};

// ==========================================
// ROTAS DA API
// ==========================================

// 1. Rota para LER o histórico de compras do usuário
app.get('/api/historico_compras', (req, res) => {
    const usuario = req.query.user; 
    const historico = bancoDeDadosCompras[usuario] || []; 
    res.json(historico);
});

// 2. Rota para SALVAR o histórico de compras
app.post('/api/historico_compras', (req, res) => {
    const { usuario, dados } = req.body; 
    bancoDeDadosCompras[usuario] = dados; 
    res.json({ mensagem: "Histórico salvo com sucesso!" });
});

// 3. Rota para LER o ciclo atual
app.get('/api/ciclo', (req, res) => {
    const usuario = req.query.user;
    const ciclo = bancoDeDadosCiclo[usuario] || 0;
    res.json({ ciclo_atual: ciclo });
});

// 4. Rota para SALVAR o ciclo atual
app.post('/api/ciclo', (req, res) => {
    const { usuario, valor } = req.body;
    bancoDeDadosCiclo[usuario] = valor;
    res.json({ mensagem: "Ciclo atualizado!" });
});

// 5. Rota para LIMPAR o histórico
app.post('/api/limpar_historico', (req, res) => {
    const { usuario } = req.body;
    delete bancoDeDadosCompras[usuario];
    delete bancoDeDadosCiclo[usuario];
    res.json({ mensagem: "Histórico apagado!" });
});

// ==========================================
// INICIANDO O SERVIDOR
// ==========================================
const PORTA = const PORTA = process.env.PORTA || process.env.PORT || 3000;
app.listen(PORTA, () => {
    console.log(`✅ API rodando perfeitamente em http://localhost:${PORTA}`);
});