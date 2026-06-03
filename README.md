<div align="center">

# 🗂️ TaskHub — Marketplace de Micro-Tarefas

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Socket.io](https://img.shields.io/badge/Socket.io-4-010101?logo=socketdotio)](https://socket.io)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?logo=stripe&logoColor=white)](https://stripe.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Plataforma full stack de micro-tarefas — tipo TaskRabbit/Fiverr — com chat em tempo real,
sistema de propostas, avaliações e integração de pagamento via Stripe.**

[🌐 Demo](https://taskhub-lovat.vercel.app) · [📡 API](#api) · [📧 Contato](mailto:danielamarallopescosta@gmail.com)

</div>

---

## ✨ Funcionalidades

**Autenticação & Roles**
- Registro com dois tipos de conta: **Executores** (fazem propostas) e **Posters** (publicam tasks)
- JWT com 7 dias de validade + proteção de rotas por role

**Tasks**
- CRUD completo com categoria, orçamento, localização, prazo e tags
- Busca por texto e filtro por categoria
- Paginação server-side
- Status: Aberta → Em andamento → Concluída

**Sistema de Propostas**
- Executores enviam propostas com preço e mensagem personalizada
- Poster aceita uma proposta → status muda, aceitor é atribuído
- Propostas concorrentes são rejeitadas automaticamente

**Chat em Tempo Real**
- Socket.io — chat privado entre poster e executor da task
- Histórico de mensagens persistido no MongoDB
- Indicador de status online/offline em tempo real

**Notificações em Tempo Real**
- Nova proposta → notifica o poster
- Proposta aceita → notifica o executor
- Task concluída → notifica o executor
- Badge de contagem não lidas na navbar

**Avaliações**
- Sistema de estrelas (1–5) após conclusão da task
- Média de rating recalculada automaticamente
- Histórico de avaliações por usuário

**Pagamento (Stripe)**
- Payment Intent criado no backend (seguro)
- Webhook para confirmar pagamento
- Task marcada como paga após confirmação

---

## 🛠️ Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + React Router v6 |
| Real-time | Socket.io (client + server) |
| Pagamentos | Stripe (Payment Intents + Webhooks) |
| Backend | Node.js + Express.js |
| Banco de dados | MongoDB + Mongoose |
| Autenticação | JWT + bcryptjs |
| Cache/Sessions | Redis (ioredis) |

---

## 📁 Estrutura

```
taskhub/
├── backend/
│   ├── src/
│   │   ├── server.js                 # Express + Socket.io + MongoDB
│   │   ├── socket/index.js           # Lógica Socket.io (auth, chat, notifs)
│   │   ├── models/
│   │   │   ├── User.js               # roles, rating, isOnline
│   │   │   ├── Task.js               # status, poster, acceptor, isPaid
│   │   │   ├── Proposal.js           # unique index: task+applicant
│   │   │   ├── Review.js
│   │   │   └── Message.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── taskController.js     # CRUD + complete + notif via io
│   │   │   ├── proposalController.js # accept → notif em tempo real
│   │   │   ├── reviewController.js   # recalcula rating automaticamente
│   │   │   ├── paymentController.js  # Stripe Payment Intent + Webhook
│   │   │   └── chatController.js     # histórico + marcar como lido
│   │   ├── routes/
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT + requireRole
│   │   │   └── errorHandler.js
│   │   └── utils/jwt.js
│
└── frontend/
    ├── src/
    │   ├── App.jsx                   # Routes + Guard por role
    │   ├── api/
    │   │   ├── axios.js              # Interceptors JWT + 401 redirect
    │   │   └── socket.js             # Singleton socket.io-client
    │   ├── context/
    │   │   ├── AuthContext.jsx       # login/register/logout + connectSocket
    │   │   └── NotificationContext.jsx # Socket events → estado de notifs
    │   ├── pages/
    │   │   ├── Home.jsx              # Grid de tasks + busca + filtros
    │   │   ├── TaskDetail.jsx        # Detalhes + propostas + chat + ações
    │   │   ├── NewTask.jsx           # Formulário publicar task
    │   │   ├── Login.jsx
    │   │   └── Register.jsx          # Seleção de role (user/poster)
    │   ├── components/
    │   │   ├── Navbar.jsx            # Notificações real-time + dark mode
    │   │   ├── TaskCard.jsx          # Card com categoria, budget, status, poster
    │   │   ├── Chat.jsx              # Chat Socket.io com histórico
    │   │   └── ui/ Spinner, Toast, Modal
    │   └── utils/helpers.js          # CATEGORIES, STATUS_CONFIG, formatters
```

---

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js 18+, MongoDB Atlas, Redis (local ou Redis Cloud), Stripe account

```bash
# Backend
cd backend
npm install
cp .env.example .env   # preencha todas as variáveis
npm run dev            # http://localhost:5000

# Frontend (outro terminal)
cd frontend
npm install
cp .env.example .env   # VITE_API_URL, VITE_SOCKET_URL, VITE_STRIPE_PUBLISHABLE_KEY
npm run dev            # http://localhost:5173
```

---

## 📡 API {#api}

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/auth/register` | ❌ | Registro com role |
| POST | `/api/auth/login` | ❌ | Login → JWT |
| GET | `/api/tasks` | ❌ | Listar com busca/filtro/paginação |
| POST | `/api/tasks` | ✅ poster | Criar task |
| GET | `/api/tasks/:id` | ❌ | Detalhe da task |
| PATCH | `/api/tasks/:id/complete` | ✅ poster | Concluir task |
| GET | `/api/proposals/task/:id` | ✅ poster | Ver propostas |
| POST | `/api/proposals/task/:id` | ✅ user | Enviar proposta |
| PATCH | `/api/proposals/:id/accept` | ✅ poster | Aceitar proposta |
| GET | `/api/chat/task/:id` | ✅ participante | Histórico de chat |
| POST | `/api/reviews/task/:id` | ✅ participante | Criar avaliação |
| POST | `/api/payments/intent/:id` | ✅ poster | Criar Payment Intent |
| POST | `/api/payments/webhook` | Stripe | Webhook de confirmação |

## 🔌 Eventos Socket.io

| Evento (emit) | Direção | Descrição |
|---------------|---------|-----------|
| `join_task` | client→server | Entra no chat da task |
| `send_message` | client→server | Envia mensagem |
| `new_message` | server→client | Recebe mensagem |
| `join_user` | client→server | Entra na sala de notificações |
| `new_proposal` | server→client | Nova proposta recebida |
| `proposal_accepted` | server→client | Proposta aceita |
| `task_completed` | server→client | Task concluída |

---

## 🌐 Deploy

**Frontend → Vercel** | **Backend → Render** | **MongoDB → Atlas** | **Redis → Redis Cloud**

```bash
# Build frontend
cd frontend && npm run build

# Variáveis no Render (backend):
# MONGODB_URI, JWT_SECRET, REDIS_URL, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, FRONTEND_URL
```

---

## 📝 Commits sugeridos

```
feat: scaffold backend with Express + Socket.io + MongoDB
feat: add User model with roles, rating and isOnline
feat: add Task, Proposal, Review, Message models
feat: add JWT auth with role-based protection
feat: add task CRUD with search, filter and pagination
feat: add proposal system with accept flow
feat: add real-time notifications via Socket.io
feat: add real-time chat with message history
feat: add review system with auto rating recalculation
feat: add Stripe Payment Intent and webhook
feat: scaffold React frontend with role-based routing
feat: add NotificationContext with Socket.io events
feat: add Home with task grid, search and category filter
feat: add TaskDetail with proposals, chat and actions
feat: add NewTask form with category and deadline
docs: complete README with API and Socket.io reference
```

---

## 🔮 Melhorias futuras

- [ ] Testes com Jest + Supertest (backend) e Playwright (e2e)
- [ ] CI/CD com GitHub Actions
- [ ] Docker Compose para desenvolvimento
- [ ] Upload de imagens (AWS S3 ou Cloudinary)
- [ ] Sistema de disputes (mediação em caso de conflito)
- [ ] Dashboard de analytics para posters
- [ ] PWA com notificações push

---

## 📄 Licença

MIT · **Daniel Costa** · [danielamarallopescosta@gmail.com](mailto:danielamarallopescosta@gmail.com)
