const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Configurações essenciais
app.use(cors()); // Permite que o frontend acesse esta API
app.use(express.json()); // Permite que a API entenda arquivos JSON

// Conexão com o MongoDB Atlas usando a variável de ambiente do Render
mongoose.connect(process.env.DATABASE_URL)
    .then(() => console.log('✅ MongoDB Conectado com sucesso!'))
    .catch(err => console.error('❌ Erro ao conectar no MongoDB:', err));

// Definindo o modelo de dados para os usuários no MongoDB
const userSchema = new mongoose.Schema({
    usuario: { type: String, required: true, unique: true, lowercase: true },
    compras: { type: Array, default: [] },
    ciclo: { type: Number, default: 0 }
});

const User = mongoose.model('User', userSchema);

// ==========================================
// ROTAS DA API
// ==========================================

// 1. Rota para LER o histórico de compras do usuário (ou consolidado para o Admin)
app.get('/api/historico_compras', async (req, res) => {
    try {
        const usuario = req.query.user;

        if (usuario && (usuario.toLowerCase() === 'admin' || usuario.toLowerCase().includes('admin'))) {
            const todosUsuarios = await User.find({});
            let todasAsCompras = [];
            
            todosUsuarios.forEach(uDoc => {
                let comprasDoUser = uDoc.compras;
                if (comprasDoUser) {
                    if (Array.isArray(comprasDoUser)) {
                        comprasDoUser.forEach(compra => {
                            todasAsCompras.push({ usuario: uDoc.usuario, ...compra });
                        });
                    } else if (typeof comprasDoUser === 'object') {
                        Object.values(comprasDoUser).forEach(compra => {
                            todasAsCompras.push({ usuario: uDoc.usuario, ...compra });
                        });
                    }
                }
            });
            return res.json(todasAsCompras);
        }

        const userDoc = await User.findOne({ usuario: usuario?.toLowerCase() });
        let historico = userDoc ? userDoc.compras : [];
        
        if (!Array.isArray(historico) && typeof historico === 'object') {
            historico = Object.values(historico);
        }
        
        res.json(historico || []);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao buscar histórico de compras." });
    }
});

// 2. Rota para SALVAR o histórico de compras
app.post('/api/historico_compras', async (req, res) => {
    try {
        const { usuario, dados } = req.body;
        if (!usuario) {
            return res.status(400).json({ erro: "Nome de usuário não informado." });
        }
        const userKey = usuario.toLowerCase();

        await User.findOneAndUpdate(
            { usuario: userKey },
            { compras: dados },
            { upsert: true, new: true }
        );

        res.json({ mensagem: "Histórico salvo com sucesso!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao salvar histórico de compras." });
    }
});

// 3. Rota para LER o ciclo atual
app.get('/api/ciclo', async (req, res) => {
    try {
        const usuario = req.query.user?.toLowerCase();
        const userDoc = await User.findOne({ usuario });
        const ciclo = userDoc ? (userDoc.ciclo || 0) : 0;
        res.json({ ciclo_atual: ciclo });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao buscar o ciclo." });
    }
});

// 4. Rota para SALVAR o ciclo atual
app.post('/api/ciclo', async (req, res) => {
    try {
        const { usuario, valor } = req.body;
        if (!usuario) {
            return res.status(400).json({ erro: "Nome de usuário não informado." });
        }
        const userKey = usuario.toLowerCase();

        await User.findOneAndUpdate(
            { usuario: userKey },
            { ciclo: valor },
            { upsert: true, new: true }
        );

        res.json({ mensagem: "Ciclo atualizado!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao atualizar o ciclo." });
    }
});

// 5. Rota para LIMPAR o histórico
app.post('/api/limpar_historico', async (req, res) => {
    try {
        const { usuario } = req.body;
        if (!usuario) {
            return res.status(400).json({ erro: "Nome de usuário não informado." });
        }
        const userKey = usuario.toLowerCase();

        await User.deleteOne({ usuario: userKey });

        res.json({ mensagem: "Histórico apagado!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao apagar histórico." });
    }
});

// ==========================================
// INICIANDO O SERVIDOR
// ==========================================
const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
    console.log(`✅ API rodando perfeitamente em http://localhost:${PORTA}`);
});