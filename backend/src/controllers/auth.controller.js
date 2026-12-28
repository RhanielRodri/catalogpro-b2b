import {
  SESSION_COOKIE_NAME,
  createAdminSession,
  getSessionCookieOptions,
  isAuthConfigured,
  revokeAdminSession,
  validateAdminSession,
  verifyAdminPassword
} from "../lib/auth.js";
import { loginFailureLimiter } from "../middleware/rateLimit.middleware.js";

export async function login(req, res, next) {
  try {
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!isAuthConfigured()) {
      return res.status(500).json({ message: "Configuração de autenticação ausente." });
    }

    if (!password) {
      return res.status(400).json({ message: "Informe a senha de acesso." });
    }

    if (!verifyAdminPassword(password)) {
      loginFailureLimiter.recordFailure(req);
      return res.status(401).json({ message: "Senha incorreta." });
    }

    loginFailureLimiter.clear(req);
    const { rawToken } = await createAdminSession();
    res.cookie(SESSION_COOKIE_NAME, rawToken, getSessionCookieOptions());
    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res, next) {
  try {
    await revokeAdminSession(req);
    const options = getSessionCookieOptions();
    delete options.maxAge;
    res.clearCookie(SESSION_COOKIE_NAME, options);
    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
}

export async function checkSession(req, res, next) {
  try {
    const authenticated = await validateAdminSession(req);
    if (authenticated) {
      return res.json({ authenticated: true });
    }
    return res.status(401).json({ authenticated: false, message: "Não autenticado." });
  } catch (error) {
    return next(error);
  }
}
