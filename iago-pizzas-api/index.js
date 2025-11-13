// index.js

// 1. IMPORTAÇÕES DE MÓDULOS
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors'); 
const bcrypt = require('bcryptjs'); // Novo: Importação do bcrypt
const db = require('./db'); // Novo: Importa o Pool de Conexões do db.js

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 2. MIDDLEWARES
app.use(cors({
    origin: '*', 
    methods: 'GET,POST,PUT,PATCH,DELETE', 
    credentials: true,
}));
app.use(express.json());

// 3. Checagem de Conexão no Pool (Agora via db.js)
// O pool tenta se conectar automaticamente.
// Não é necessário o db.connect() aqui.

// 4. Rota de Cadastro de Cliente (Usando ASYNC/AWAIT)
app.post('/api/cadastro', async (req, res) => {
    // Chaves que vêm do frontend
    const { name, cpf, email, phone, address, password } = req.body;
    
    // Nível de segurança para a criptografia
    const saltRounds = 10; 

    try {
        // A. VERIFICA DUPLICIDADE
        const checkSql = 'SELECT cpf, email FROM cliente WHERE cpf = ? OR email = ?';
        // 'db.query' com o mysql2/promise retorna [rows, fields]
        const [results] = await db.query(checkSql, [cpf, email]);

        if (results.length > 0) {
            // Duplicidade encontrada, retorna 409 (Conflict)
            return res.status(409).json({ message: 'CPF ou Email já cadastrado.' });
        }

        // B. CRIPTOGRAFA A SENHA
        const senha_hash = await bcrypt.hash(password, saltRounds);

        // C. INSERÇÃO NO BANCO DE DADOS
        const insertSql = 'INSERT INTO cliente (nome, cpf, email, telefone, endereco, senha_hash) VALUES (?, ?, ?, ?, ?, ?)';
        
        const [result] = await db.query(insertSql, [name, cpf, email, phone, address, senha_hash]);

        // Inserção bem-sucedida
        res.status(200).json({ 
            message: 'Cliente cadastrado com sucesso!', 
            id: result.insertId 
        });

    } catch (error) {
        // Loga o erro REAL do MySQL no console do servidor
        console.error('❌ Erro no Cadastro de Cliente:', error.message || error); 
        
        // Retorna o erro 500 para o frontend
        return res.status(500).json({ message: 'Erro interno do servidor ao processar o cadastro.' });
    }
});


// 5. INICIALIZAÇÃO DO SERVIDOR
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    // Se o console.log de conexão do seu terminal ainda estiver lá, remova-o
});