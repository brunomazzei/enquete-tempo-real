// Importações necessárias
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

// Inicialização do Prisma Client (ORM para banco de dados)
const prisma = new PrismaClient();

// Criação do servidor Express
const app = express();
const porta = process.env.PORT || 3001;

// Criação do servidor HTTP (necessário para Socket.io)
const servidorHttp = createServer(app);

// Configuração do Socket.io para comunicação em tempo real
const io = new Server(servidorHttp, {
  cors: {
    origin: 'http://localhost:3000', // Permite conexões do frontend
    methods: ['GET', 'POST']
  }
});

// Middlewares do Express
app.use(cors()); // Permite requisições de outros domínios
app.use(express.json()); // Permite receber dados em formato JSON

// ============================================
// ROTAS DA API REST
// ============================================

// Rota para criar uma nova enquete
app.post('/api/enquetes', async (req, res) => {
  try {
    const { pergunta, opcoes } = req.body;

    // Validação: verifica se pergunta e opcoes foram fornecidas
    if (!pergunta || !opcoes || opcoes.length < 2) {
      return res.status(400).json({
        erro: 'Pergunta e pelo menos 2 opções são obrigatórias'
      });
    }

    // Cria a enquete no banco de dados com suas opções
    const enquete = await prisma.enquete.create({
      data: {
        pergunta: pergunta,
        opcoes: {
          create: opcoes.map(texto => ({ texto: texto, votos: 0 }))
        }
      },
      include: {
        opcoes: true // Inclui as opções na resposta
      }
    });

    // Retorna a enquete criada com status 201 (Created)
    res.status(201).json(enquete);
  } catch (erro) {
    console.error('Erro ao criar enquete:', erro);
    res.status(500).json({ erro: 'Erro ao criar enquete' });
  }
});

// Rota para buscar uma enquete específica pelo ID
app.get('/api/enquetes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Busca a enquete no banco de dados
    const enquete = await prisma.enquete.findUnique({
      where: { id: id },
      include: {
        opcoes: true // Inclui as opções na resposta
      }
    });

    // Se não encontrou, retorna 404
    if (!enquete) {
      return res.status(404).json({ erro: 'Enquete não encontrada' });
    }

    // Retorna a enquete encontrada
    res.json(enquete);
  } catch (erro) {
    console.error('Erro ao buscar enquete:', erro);
    res.status(500).json({ erro: 'Erro ao buscar enquete' });
  }
});

// Rota para registrar um voto em uma opção
app.post('/api/enquetes/:idEnquete/votar', async (req, res) => {
  try {
    const { idEnquete } = req.params;
    const { idOpcao } = req.body;

    // Validação: verifica se idOpcao foi fornecido
    if (!idOpcao) {
      return res.status(400).json({ erro: 'ID da opção é obrigatório' });
    }

    // Incrementa o contador de votos da opção
    const opcaoAtualizada = await prisma.opcao.update({
      where: { id: idOpcao },
      data: {
        votos: {
          increment: 1 // Incrementa o valor de votos em 1
        }
      }
    });

    // Busca todas as opções da enquete atualizadas
    const opcoesAtualizadas = await prisma.opcao.findMany({
      where: { idEnquete: idEnquete }
    });

    // Emite evento Socket.io apenas para os clientes na sala desta enquete
    // Isso atualiza a tela de todos os usuários vendo esta enquete em tempo real
    // Usar 'to()' em vez de 'emit()' envia apenas para a sala específica
    io.to(idEnquete).emit('votoAtualizado', {
      idEnquete: idEnquete,
      opcoes: opcoesAtualizadas
    });

    // Retorna sucesso
    res.json({ sucesso: true, opcao: opcaoAtualizada });
  } catch (erro) {
    console.error('Erro ao registrar voto:', erro);
    res.status(500).json({ erro: 'Erro ao registrar voto' });
  }
});

// Rota de teste para verificar se o servidor está funcionando
app.get('/api/status', (req, res) => {
  res.json({ status: 'Servidor funcionando!' });
});

// ============================================
// CONFIGURAÇÃO DO SOCKET.IO
// ============================================

// Evento disparado quando um cliente se conecta via Socket.io
io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  // Evento disparado quando um cliente entra em uma sala de enquete
  // Isso permite que o servidor saiba quais clientes estão vendo qual enquete
  socket.on('entrarEnquete', (idEnquete) => {
    socket.join(idEnquete); // Adiciona o cliente à sala da enquete
    console.log(`Cliente ${socket.id} entrou na enquete ${idEnquete}`);
  });

  // Evento disparado quando um cliente se desconecta
  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
  });
});

// ============================================
// INICIALIZAÇÃO DO SERVIDOR
// ============================================

// Inicia o servidor HTTP na porta especificada
servidorHttp.listen(porta, () => {
  console.log(`Servidor rodando na porta ${porta}`);
  console.log(`API disponível em http://localhost:${porta}/api`);
});

