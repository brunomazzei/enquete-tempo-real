# Sistema de Enquetes em Tempo Real

Aplicação Fullstack desenvolvida para projeto universitário que permite criar enquetes e visualizar resultados atualizados em tempo real através de WebSockets.

## 📋 Índice

1. [Tecnologias Utilizadas](#tecnologias-utilizadas)
2. [Estrutura do Projeto](#estrutura-do-projeto)
3. [Instalação e Configuração](#instalação-e-configuração)
4. [Como Executar](#como-executar)
5. [Fluxo de Dados](#fluxo-de-dados)
6. [Arquitetura do Sistema](#arquitetura-do-sistema)
7. [Explicação das Tecnologias](#explicação-das-tecnologias)

---

## 🛠 Tecnologias Utilizadas

### Backend
- **Node.js**: Runtime JavaScript no servidor
- **Express**: Framework web minimalista para Node.js
- **Prisma**: ORM (Object-Relational Mapping) para gerenciar o banco de dados
- **SQLite**: Banco de dados relacional leve e portátil
- **Socket.io**: Biblioteca para comunicação em tempo real via WebSockets

### Frontend
- **React**: Biblioteca JavaScript para construção de interfaces
- **Vite**: Build tool moderna e rápida para desenvolvimento
- **React Router DOM**: Roteamento de páginas no React
- **Chart.js**: Biblioteca para criação de gráficos
- **Socket.io Client**: Cliente Socket.io para comunicação em tempo real

---

## 📁 Estrutura do Projeto

```
Projeto Final Wender/
├── backend/
│   ├── src/
│   │   ├── server.js          # Servidor Express e Socket.io
│   │   └── prisma.js           # Configuração do Prisma Client
│   ├── prisma/
│   │   └── schema.prisma       # Schema do banco de dados
│   ├── package.json
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CriarEnquete.jsx
│   │   │   ├── CriarEnquete.css
│   │   │   ├── VisualizarEnquete.jsx
│   │   │   └── VisualizarEnquete.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .gitignore
└── README.md
```

---

## 🚀 Instalação e Configuração

### Pré-requisitos

Certifique-se de ter instalado:
- **Node.js** (versão 18 ou superior)
- **npm** (geralmente vem com o Node.js)

### Passo 1: Instalar Dependências do Backend

```bash
cd backend
npm install
```

### Passo 2: Configurar o Banco de Dados

```bash
# Gerar o cliente Prisma
npx prisma generate

# Criar as tabelas no banco de dados
npx prisma migrate dev --name init
```

Este comando irá:
- Criar o arquivo `prisma/dev.db` (banco SQLite)
- Criar as tabelas `Enquete` e `Opcao` conforme o schema

### Passo 3: Instalar Dependências do Frontend

```bash
cd ../frontend
npm install
```

---

## ▶️ Como Executar

### Terminal 1: Backend

```bash
cd backend
npm run dev
```

O servidor backend estará rodando em: `http://localhost:3001`

### Terminal 2: Frontend

```bash
cd frontend
npm run dev
```

O frontend estará rodando em: `http://localhost:3000`

### Acessar a Aplicação

Abra seu navegador em: **http://localhost:3000**

---

## 🔄 Fluxo de Dados

### 1. Criação de Enquete

```
Usuário preenche formulário
    ↓
Frontend envia POST /api/enquetes
    ↓
Backend valida dados
    ↓
Prisma cria registro no SQLite
    ↓
Backend retorna enquete criada (com ID)
    ↓
Frontend redireciona para /enquete/{id}
```

### 2. Visualização e Votação

```
Usuário acessa /enquete/{id}
    ↓
Frontend faz GET /api/enquetes/{id}
    ↓
Backend busca dados no SQLite via Prisma
    ↓
Frontend exibe enquete e conecta Socket.io
    ↓
Usuário clica em uma opção
    ↓
Frontend envia POST /api/enquetes/{id}/votar
    ↓
Backend incrementa voto no SQLite
    ↓
Backend emite evento Socket.io 'votoAtualizado'
    ↓
Todos os clientes conectados recebem atualização
    ↓
Gráfico atualiza automaticamente (sem recarregar página)
```

### 3. Atualização em Tempo Real

```
Cliente A vota
    ↓
Backend atualiza banco e emite evento Socket.io
    ↓
Socket.io envia evento para TODOS os clientes conectados
    ↓
Cliente B, C, D... recebem evento 'votoAtualizado'
    ↓
Frontend atualiza estado React
    ↓
Gráfico re-renderiza com novos dados
```

---

## 🏗 Arquitetura do Sistema

### Backend (Express + Socket.io)

```
┌─────────────────────────────────────┐
│         Express Server              │
│  ┌───────────────────────────────┐  │
│  │   REST API Routes              │  │
│  │   - POST /api/enquetes        │  │
│  │   - GET /api/enquetes/:id     │  │
│  │   - POST /api/enquetes/:id/   │  │
│  │     votar                     │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │   Socket.io Server            │  │
│  │   - connection                │  │
│  │   - entrarEnquete             │  │
│  │   - votoAtualizado (emit)    │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
            ↓              ↓
      ┌─────────┐    ┌──────────┐
      │ Prisma  │    │ Socket.io│
      │  ORM    │    │ Clients  │
      └─────────┘    └──────────┘
            ↓
      ┌─────────┐
      │ SQLite  │
      │  DB     │
      └─────────┘
```

### Frontend (React)

```
┌─────────────────────────────────────┐
│         React App                   │
│  ┌───────────────────────────────┐  │
│  │   React Router                │  │
│  │   - / (CriarEnquete)          │  │
│  │   - /enquete/:id              │  │
│  │     (VisualizarEnquete)       │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │   Socket.io Client            │  │
│  │   - connect                   │  │
│  │   - entrarEnquete             │  │
│  │   - votoAtualizado (listen)   │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │   Chart.js                    │  │
│  │   - Bar Chart                 │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## 📚 Explicação das Tecnologias

### Por que Node.js?

**Node.js** foi escolhido porque:
- Permite usar JavaScript tanto no frontend quanto no backend (mesma linguagem)
- Excelente performance para aplicações I/O intensivas (como APIs REST)
- Ecossistema rico (npm) com muitas bibliotecas disponíveis
- Ideal para aplicações em tempo real (WebSockets)
- Facilita o aprendizado ao manter consistência de linguagem

### Por que Express?

**Express** foi escolhido porque:
- Framework minimalista e fácil de entender
- Não impõe muitas abstrações, facilitando o aprendizado
- Padrão de mercado para APIs REST em Node.js
- Excelente documentação e comunidade
- Permite focar na lógica de negócio sem complexidade desnecessária

### Por que Prisma + SQLite?

**Prisma** foi escolhido porque:
- ORM moderno que simplifica interações com banco de dados
- Type-safety (validação de tipos em tempo de desenvolvimento)
- Migrations automáticas (facilita versionamento do banco)
- Interface intuitiva e código limpo
- Gera código TypeScript/JavaScript a partir do schema

**SQLite** foi escolhido porque:
- Banco de dados em arquivo (não precisa de servidor separado)
- Perfeito para desenvolvimento e projetos acadêmicos
- Zero configuração (apenas um arquivo `.db`)
- Portátil (pode copiar o arquivo facilmente)
- Suficiente para MVP e demonstrações

### Por que Socket.io?

**Socket.io** foi escolhido porque:
- Implementa WebSockets de forma simples e robusta
- Fallback automático para outras tecnologias se WebSocket não estiver disponível
- API simples e intuitiva (`emit`, `on`)
- Suporta "salas" (rooms) para organizar conexões
- Ideal para atualizações em tempo real sem polling

### Por que React?

**React** foi escolhido porque:
- Biblioteca mais popular para interfaces web
- Componentização facilita organização do código
- Reatividade automática (atualiza UI quando estado muda)
- Ecossistema rico (muitas bibliotecas compatíveis)
- Hooks modernos (`useState`, `useEffect`) simplificam código

### Por que Vite?

**Vite** foi escolhido porque:
- Build tool extremamente rápida (Hot Module Replacement instantâneo)
- Configuração mínima (zero-config para React)
- Melhor experiência de desenvolvimento que Create React App
- Build otimizado para produção
- Suporte nativo a ES modules

### Por que Chart.js?

**Chart.js** foi escolhido porque:
- Biblioteca simples e bem documentada
- Gráficos responsivos e bonitos por padrão
- Fácil integração com React (via react-chartjs-2)
- Suporta animações suaves
- Leve e performático

---

## 🎯 Funcionalidades

### Tela de Criação (`/`)
- Formulário para criar nova enquete
- Campo para pergunta
- Campos dinâmicos para opções (adicionar/remover)
- Validação de dados
- Redirecionamento automático após criação

### Tela de Votação (`/enquete/:id`)
- Exibe pergunta da enquete
- Botões clicáveis para cada opção
- Gráfico de barras atualizado em tempo real
- Lista de opções com barras de progresso
- Contadores de votos e percentuais
- Atualização automática quando outros usuários votam

---

## 🔍 Comandos Úteis

### Backend

```bash
# Desenvolvimento (com watch mode)
npm run dev

# Produção
npm start

# Abrir Prisma Studio (interface visual do banco)
npm run prisma:studio

# Criar nova migration
npx prisma migrate dev --name nome_da_migration
```

### Frontend

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build de produção
npm run preview
```

---

## 📝 Notas Importantes

1. **Nomenclatura em Português**: Todo o código utiliza nomenclatura em português (variáveis, funções, rotas, tabelas) para facilitar o entendimento acadêmico.

2. **Comentários Explicativos**: O código contém comentários detalhados explicando cada parte importante.

3. **Tratamento de Erros**: Implementado com `try/catch` para evitar crashes da aplicação.

4. **CORS**: Configurado para permitir comunicação entre frontend (porta 3000) e backend (porta 3001).

5. **Banco de Dados**: O arquivo `prisma/dev.db` é criado automaticamente na primeira execução.

---

## 🐛 Solução de Problemas

### Erro: "Cannot find module '@prisma/client'"
```bash
cd backend
npx prisma generate
```

### Erro: "Database does not exist"
```bash
cd backend
npx prisma migrate dev --name init
```

### Erro: "Port already in use"
- Verifique se já existe um processo rodando nas portas 3000 ou 3001
- No Windows: `netstat -ano | findstr :3000`
- Encerre o processo ou altere a porta no código

### Socket.io não conecta
- Verifique se o backend está rodando na porta 3001
- Verifique se o CORS está configurado corretamente
- Abra o console do navegador (F12) para ver erros

---

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais e acadêmicos.

