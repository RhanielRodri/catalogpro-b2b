import { validateAdminSession } from "../lib/auth.js";

export async function requireAuth(req, res, next) {
  try {
    const authenticated = await validateAdminSession(req);
    if (authenticated) {
      return next();
    }
    return res.status(401).json({ message: "Não autorizado." });
  } catch (error) {
    return next(error);
  }
}
