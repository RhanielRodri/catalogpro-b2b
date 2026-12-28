---
project: CatalogPro B2B
updated_at: "2026-12-28T15:05:00-03:00"
review_at: "2027-01-04"
status: active
current_phase: case Novera finalizado localmente, pronto para revisão e deploy
technical_baseline:
  commit: 57f88f686a1cb08dd257e0a681726190e530abb7
  validation_status: local_build_and_qa_verified_pending_deploy
  validated_at: "2026-12-28T18:01:33Z"
  validated:
    - build de produção local do frontend (`npm run build` em `catalogpro-b2b/`, 43 módulos, 24 WebPs copiados para `dist/products/`)
    - API e banco de produção no Render verificados ao vivo (`GET /api/health` -> `ok`, `GET /api/products` -> 24 SKUs Novera ativos)
    - QA automatizado em Playwright headless no preview local (`http://127.0.0.1:4173`): 24/24 fotos carregadas sem 404 local, zero pageerrors, Hero interativo, filtro rápido por categoria, modal com seletor de quantidade, persistência de cotação em `localStorage`, modo simulação de WhatsApp, login `/admin` e mobile 390×844 sem overflow horizontal
  not_validated:
    - deploy em produção na Vercel das alterações locais desta rodada (aguardando autorização de commit e push)
    - fluxo ponta a ponta em produção pós-deploy (criação de cotação em `catalogpro-b2b.vercel.app` -> conferência real no `/admin` com API Render)
source: inspeção de código, build local, Playwright headless e sondagem real da API Render
source_of_truth: Git e código observável no repositório
---

# Estado do projeto

## Resumo da entrega atual (não commitada — aguardando confirmação)

- **Identidade visual de catálogo real (24/24 SKUs):** geradas e otimizadas em WebP (`720×540`, `350.1 KB` no total) todas as 24 fotos de estúdio industriais em `catalogpro-b2b/public/products/nv-*.webp`, mapeadas em `src/utils/productMedia.js` com componente unificado `src/components/ProductVisual.jsx` e fallback técnico para novos itens cadastrados via admin.
- **Hero interativo e confiança B2B:** prévia do Hero agora usa miniaturas reais e adiciona itens direto na cotação; removidos todos os emojis soltos; adicionados filtros rápidos por categoria com contador, seção institucional `#condicoes` e rodapé estruturado com acesso direto ao `/admin`.
- **UX de cotação e modo simulação:** persistência da lista em `localStorage` com reconciliação por SKU ao sincronizar com a API, estado selecionado nos cards, seletor de quantidade no modal, validação de e-mail e modo simulação explícito para WhatsApp (sem número fictício quebrado) tanto no catálogo quanto na resposta do `/admin`.
- **Painel `/admin`:** suporte a miniatura e URL de imagem opcional no CRUD de produtos, prévia de resposta WhatsApp em modo simulação, link de retorno ao catálogo no login e correções de contraste/responsividade em `admin.css`.
- **Hardening de segurança (base pronta para clientes):** tabela `AdminSession` (migration idempotente) com token aleatório + hash SHA-256 e revogação real no logout, verificação timing-safe + suporte a `ADMIN_PASSWORD_HASH` (`scrypt`), `trust proxy` + rate limit no login (5 falhas / 15 min) e API geral, proxy `/api/*` no `vercel.json` com cookie `SameSite=Lax` + validação CSRF (`Origin` + `X-Requested-With`), headers HTTP de segurança no backend e na Vercel, validação estrita de URL em `image`, trava de produção em `seed.js`, `AdminLogin` condicionado a `brand.demoMode`, versões fixadas e `npm audit` zerado (`0 vulnerabilities` no backend e frontend).
- **Documentação e vitrine:** novos prints limpos da Novera em `docs/screenshots/` e `README.md` atualizado.

## Validações observadas

- **Local (`http://127.0.0.1:4173`, `dist/`):** build Vite (`213ms`), 24/24 imagens carregadas (`naturalWidth > 0`, 0 erros 404 locais), 0 `pageerror`, fluxo interativo completo validado e mobile `390×844` com `scrollWidth === 390`.
- **Produção Render (`https://catalogpro-b2b-api.onrender.com/api`):** `/api/health` respondeu `{"status":"ok","service":"CatalogPro B2B API","database":"ok"}` após cold start (~15s) e `/api/products` retornou os 24 SKUs Novera migrados.
- **Pendente após autorização:** `git commit` + `git push origin main` (que dispara deploy automático na Vercel) e smoke test real em `https://catalogpro-b2b.vercel.app/` + `/admin`.
