import { Router } from "express";
import { checkSession, login, logout } from "../controllers/auth.controller.js";
import { loginFailureLimiter } from "../middleware/rateLimit.middleware.js";
import { noStoreHeaders } from "../middleware/security.middleware.js";

const authRoutes = Router();

authRoutes.use(noStoreHeaders);
authRoutes.post("/login", loginFailureLimiter.check, login);
authRoutes.post("/logout", logout);
authRoutes.get("/check", checkSession);

export default authRoutes;
