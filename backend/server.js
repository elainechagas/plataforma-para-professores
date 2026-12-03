const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rota inicial
app.get('/', (req, res) => {
  res.json({
    mensagem: 'API da Plataforma para Professores funcionando!',
    status: 'online'
  });
});

// Rota de teste
app.get('/api/status', (req, res) => {
  res.json({
    projeto: 'Plataforma para Professores',
    servidor: 'Node.js + Express',
    status: 'Funcionando'
  });
});

// Inicialização do servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});