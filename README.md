# Novera Suprimentos Industriais — CatalogPro B2B

Sistema full stack de catálogo técnico B2B e gestão de cotações corporativas, configurado para o case demonstrativo **Novera Suprimentos Industriais** (desenvolvido pela **SOR ONE**).

O comprador industrial pesquisa itens por categoria, marca, SKU ou especificação técnica, monta sua lista de cotação (persistida no navegador) e registra o pedido com CNPJ, modalidade de entrega/retirada e urgência. A equipe comercial acompanha as solicitações no painel `/admin`, atualiza o status de atendimento e gerencia o catálogo de produtos.

---

## Demonstração

| | URL |
|---|---|
| **Catálogo público** | https://catalogpro-b2b.vercel.app/ |
| **Painel comercial** | https://catalogpro-b2b.vercel.app/admin |
| **API (healthcheck)** | https://catalogpro-b2b-api.onrender.com/api/health |
| **Senha demo (`/admin`)** | `catalogpro-demo` |

> A API roda no Render (plano gratuito). O primeiro acesso após inatividade pode levar de 15 a 30 segundos para inicializar; durante o aquecimento, o frontend mantém navegação imediata e sincroniza automaticamente quando a API responde.

> **Modo simulação de WhatsApp:** para evitar disparo para números fictícios, a demonstração gera a prévia completa da mensagem comercial pronta para cópia (tanto na confirmação da cotação quanto na resposta do painel admin). Na implantação real, basta ativar o número comercial em `src/config/brand.js`.

---

## Funcionalidades

### Catálogo público (Novera Suprimentos Industriais)

- Identidade white-label centralizada em `catalogpro-b2b/src/config/brand.js` + logo SVG própria (`NoveraLogo.jsx`)
- 24 suprimentos industriais em 6 categorias de MRO com fotos de estúdio otimizadas em WebP (`350 KB` no total)
- Prévia interativa no Hero (`Seleção rápida B2B`) sincronizada com a lista de cotação real
- Barra de filtros rápidos por categoria com contador de itens + busca por nome, SKU, categoria, marca ou descrição
- Cards com estado visual de seleção (`Na cotação · Nx`), embalagem, lote mínimo e disponibilidade
- Modal de ficha técnica completo com especificações e seletor de quantidade antes de adicionar
- Drawer de cotação com miniaturas, ajuste fino de quantidades, botão limpar lista e persistência em `localStorage`
- Formulário B2B com validação (nome, empresa, CNPJ opcional, telefone, e-mail, modalidade entrega/retirada, cidade e urgência)
- Confirmação com número de protocolo, prévia da mensagem formatada para WhatsApp (modo simulação), cópia em 1 clique e atalho para o `/admin`
- Seção institucional de condições comerciais B2B e rodapé com acesso direto ao painel demonstrativo
- Layout responsivo validado em desktop (`1440×900`) e mobile (`390×844`) sem overflow horizontal

### Painel comercial (`/admin`)

- Login protegido por sessão via cookie `httpOnly`
- Dashboard com métricas por status (`Novas`, `Em análise`, `Respondidas`, `Fechadas`)
- Busca e filtros rápidos de cotações + destaque para pedidos `Urgente`
- Detalhes completos do pedido, atualização de status e prévia de resposta para WhatsApp (modo simulação + copiar)
- Gestão completa do catálogo (CRUD de produtos: criar, editar, ativar/desativar, remover com proteção de integridade para itens já cotados e suporte a URL de imagem)

---

## Tecnologias

**Frontend (`catalogpro-b2b/`)**
- React 19 + Vite 8
- CSS puro com custom properties (zero framework)
- Deploy: Vercel

**Backend (`backend/`)**
- Node.js + Express
- Prisma ORM + PostgreSQL
- Deploy: Render

---

## Segurança

- Sessão administrativa por token aleatório com hash SHA-256 salvo em banco (`AdminSession`), expiração de 7 dias e revogação real no logout (a senha nunca vai no cookie)
- Verificação de senha em tempo constante (`crypto.timingSafeEqual`) com suporte a hash `scrypt` (`ADMIN_PASSWORD_HASH`)
- Proxy `/api/*` via `vercel.json` permitindo cookie `httpOnly` + `secure` + `sameSite: lax` no mesmo domínio (compatível com Safari/iOS e protegido contra CSRF cross-site)
- Proteção CSRF por validação de `Origin`/`Referer` + cabeçalho `X-Requested-With` nas mutações
- `trust proxy` configurado + rate limit contra força bruta no login (5 falhas / 15 min por IP), cotações (5/min) e limite geral da API (120/min)
- Headers HTTP de segurança no Express e na Vercel (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` em auth/cotações)
- Validação estrita de payload e URLs de imagem (bloqueio de `javascript:`, `data:` e path traversal) + trava contra `seed.js` em produção
- Dependências com versões fixadas e `npm audit` zerado (`0 vulnerabilities`)

---

## Estrutura do projeto

```
CatalogPro B2B/
├── catalogpro-b2b/           Frontend React/Vite
│   ├── public/products/      24 fotos de estúdio WebP (NV-FIX-001 a NV-ELE-024)
│   └── src/
│       ├── admin/            Painel comercial (cotações + CRUD de produtos)
│       ├── components/       Catálogo público, Hero interativo, modal, drawer e condições B2B
│       ├── config/           Identidade white-label (brand.js)
│       ├── data/             Fallback local do catálogo Novera
│       ├── services/         Cliente HTTP da API
│       └── utils/            Resolução de mídia e formatação de mensagens WhatsApp
├── backend/                  API Node/Express/Prisma
│   ├── prisma/migrations/    Schema e seed idempotente do catálogo Novera
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       └── routes/
└── docs/
    └── screenshots/
```

---

## Endpoints da API

```
GET    /api/health
GET    /api/products
POST   /api/products            [auth]
PATCH  /api/products/:id        [auth]
DELETE /api/products/:id        [auth]
GET    /api/categories
GET    /api/brands
GET    /api/quotes              [auth]
GET    /api/quotes/:id          [auth]
POST   /api/quotes
PATCH  /api/quotes/:id/status   [auth]
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/check
```

---

## Como executar localmente

### Frontend

```bash
cd catalogpro-b2b
npm install
npm run dev
```

`.env` do frontend:

```env
VITE_API_URL=http://localhost:3333/api
```

### Backend

```bash
cd backend
npm install
```

`.env` do backend:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/catalogpro"
FRONTEND_URL="http://localhost:5173"
ADMIN_SECRET="sua_senha_admin"
PORT=3333
NODE_ENV=development
```

```bash
npm run prisma:deploy
npm run dev
```

---

## Screenshots

### Home — desktop
![Home desktop](docs/screenshots/home-desktop.png)

### Catálogo técnico — desktop
![Catálogo desktop](docs/screenshots/catalogo-desktop.png)

### Ficha técnica do produto (modal)
![Modal de produto](docs/screenshots/produto-modal.png)

### Lista e formulário de cotação (modo simulação)
![Drawer de cotação](docs/screenshots/drawer-cotacao.png)

### Condições comerciais B2B e rodapé
![Condições B2B](docs/screenshots/condicoes-desktop.png)

### Home e catálogo — mobile
![Home mobile](docs/screenshots/home-mobile.png)
![Catálogo mobile](docs/screenshots/catalogo-mobile.png)

### Painel comercial — login e dashboard
![Admin login](docs/screenshots/admin-login.png)
![Admin dashboard](docs/screenshots/admin-dashboard.png)
![Admin mobile](docs/screenshots/admin-mobile.png)

---

## Autor

Desenvolvido por Rhaniel Rodrigues — **SOR ONE**.

GitHub: https://github.com/RhanielRodri
