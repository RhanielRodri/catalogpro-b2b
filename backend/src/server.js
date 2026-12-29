import cookieParser from "cookie-parser";
import cors from "cors";
import "dotenv/config";
import express from "express";
import authRoutes from "./routes/auth.routes.js";
import brandsRoutes from "./routes/brands.routes.js";
import categoriesRoutes from "./routes/categories.routes.js";
import productsRoutes from "./routes/products.routes.js";
import quotesRoutes from "./routes/quotes.routes.js";
import prisma from "./lib/prisma.js";
import { isAuthConfigured } from "./lib/auth.js";
import { apiRateLimit } from "./middleware/rateLimit.middleware.js";
import {
  createCsrfProtection,
  requirePlainObjectBody,
  securityHeaders
} from "./middleware/security.middleware.js";

const app = express();
const PORT = process.env.PORT || 3333;
const isProd = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.set("trust proxy", 1);

if (!isAuthConfigured()) {
  console.warn("[AVISO] ADMIN_SECRET/ADMIN_PASSWORD_HASH não configurado — o painel admin não funcionará.");
}

const devOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:4173"
];

const configuredOrigins = String(process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [
  ...(isProd ? [] : devOrigins),
  ...configuredOrigins
];

app.use(securityHeaders);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());
app.use("/api", apiRateLimit);
app.use("/api", createCsrfProtection(allowedOrigins));
app.use("/api", requirePlainObjectBody);

app.get("/api/health", async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return response.json({
      status: "ok",
      service: "CatalogPro B2B API",
      database: "ok"
    });
  } catch {
    return response.status(503).json({
      status: "error",
      service: "CatalogPro B2B API",
      database: "unavailable",
      message: "Banco de dados indisponível."
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/brands", brandsRoutes);
app.use("/api/quotes", quotesRoutes);

app.use((_request, response) => {
  return response.status(404).json({ message: "Rota não encontrada." });
});

app.use((error, _request, response, _next) => {
  if (error?.type === "entity.parse.failed" || error instanceof SyntaxError) {
    return response.status(400).json({ message: "JSON inválido na requisição." });
  }
  if (error?.type === "entity.too.large") {
    return response.status(413).json({ message: "Payload excede o limite permitido." });
  }
  if (isProd) {
    console.error(`[${new Date().toISOString()}] 500:`, error.message);
  } else {
    console.error(error);
  }
  return response.status(500).json({ message: "Erro interno do servidor." });
});

app.listen(PORT, () => {
  console.log(`CatalogPro B2B API running on port ${PORT} [${isProd ? "production" : "development"}]`);
});
