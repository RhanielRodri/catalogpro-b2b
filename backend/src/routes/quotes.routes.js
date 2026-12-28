import { Router } from "express";
import {
  createQuote,
  getQuoteById,
  listQuotes,
  updateQuoteStatus
} from "../controllers/quotes.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { quoteRateLimit } from "../middleware/rateLimit.middleware.js";
import { noStoreHeaders } from "../middleware/security.middleware.js";

const quotesRoutes = Router();

quotesRoutes.use(noStoreHeaders);
quotesRoutes.post("/", quoteRateLimit, createQuote);
quotesRoutes.get("/", requireAuth, listQuotes);
quotesRoutes.get("/:id", requireAuth, getQuoteById);
quotesRoutes.patch("/:id/status", requireAuth, updateQuoteStatus);

export default quotesRoutes;
