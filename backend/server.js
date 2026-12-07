const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const arquivoPlanos = path.join(__dirname, 'planos.json');

const etapasPermitidas = [
  'Educação Infantil',
  'Ensino Fundamental',
  'Ensino Médio'
];

// Ler os planos salvos
function lerPlanos() {
  try {
    if (!fs.existsSync(arquivoPlanos)) {
      return [];
    }

    const dados = fs.readFileSync(arquivoPlanos, 'utf8');
    const planos = JSON.parse(dados);

    return Array.isArray(planos) ? planos : [];
  } catch (erro) {
    console.error('Erro ao ler planos:', erro);
    return [];
  }
}

// Salvar os planos no arquivo
function salvarPlanos(planos) {
  fs.writeFileSync(
    arquivoPlanos,
    JSON.stringify(planos, null, 2),
    'utf8'
  );
}

// Rota inicial
app.get('/', (req, res) => {
  res.json({
    mensagem: 'API do Assistente Inteligente para Professores de Educação Física funcionando!',
    status: 'online'
  });
});

// Consultar planos
app.get('/api/planos', (req, res) => {
  const planos = lerPlanos();

  // Compatibilidade com registros antigos
  const planosCompatíveis = planos.map(plano => ({
    ...plano,
    etapa: plano.etapa || 'Ensino Fundamental',
    habilidades: Array.isArray(plano.habilidades)
      ? plano.habilidades
      : plano.habilidade
        ? [{ codigo: plano.habilidade, descricao: '' }]
        : []
  }));

  res.json(planosCompatíveis);
});

// Cadastrar plano
app.post('/api/planos', (req, res) => {
  const {
    titulo,
    tema,
    ano,
    etapa,
    habilidades,
    objetivo
  } = req.body;

  if (
    !titulo?.trim() ||
    !tema ||
    !ano ||
    !objetivo?.trim() ||
    !Array.isArray(habilidades) ||
    habilidades.length === 0
  ) {
    return res.status(400).json({
      mensagem: 'Preencha todos os campos e adicione pelo menos uma habilidade.'
    });
  }

  const etapaFinal = etapa || 'Ensino Fundamental';

  if (!etapasPermitidas.includes(etapaFinal)) {
    return res.status(400).json({
      mensagem: 'Selecione uma etapa de ensino válida.'
    });
  }

  const habilidadesValidas = habilidades.every(habilidade =>
    habilidade &&
    typeof habilidade.codigo === 'string' &&
    habilidade.codigo.trim() &&
    typeof habilidade.descricao === 'string' &&
    habilidade.descricao.trim()
  );

  if (!habilidadesValidas) {
    return res.status(400).json({
      mensagem: 'Verifique os códigos e as descrições das habilidades.'
    });
  }

  const planos = lerPlanos();

  const proximoId = planos.length > 0
    ? Math.max(...planos.map(plano => Number(plano.id) || 0)) + 1
    : 1;

  const novoPlano = {
    id: proximoId,
    titulo: titulo.trim(),
    etapa: etapaFinal,
    tema,
    ano,
    habilidades: habilidades.map(habilidade => ({
      codigo: habilidade.codigo.trim(),
      descricao: habilidade.descricao.trim()
    })),
    objetivo: objetivo.trim()
  };

  try {
    planos.push(novoPlano);
    salvarPlanos(planos);

    return res.status(201).json({
      mensagem: 'Plano cadastrado com sucesso!',
      plano: novoPlano
    });
  } catch (erro) {
    console.error('Erro ao salvar plano:', erro);

    return res.status(500).json({
      mensagem: 'Erro interno ao salvar o plano.'
    });
  }
});

// Excluir plano
app.delete('/api/planos/:id', (req, res) => {
  const id = Number(req.params.id);
  const planos = lerPlanos();

  const novosPlanos = planos.filter(plano => plano.id !== id);

  if (novosPlanos.length === planos.length) {
    return res.status(404).json({
      mensagem: 'Plano não encontrado.'
    });
  }

  try {
    salvarPlanos(novosPlanos);

    res.json({
      mensagem: 'Plano excluído com sucesso!'
    });
  } catch (erro) {
    console.error('Erro ao excluir plano:', erro);

    res.status(500).json({
      mensagem: 'Erro interno ao excluir o plano.'
    });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});