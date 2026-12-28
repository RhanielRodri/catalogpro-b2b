const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function securityHeaders(_req, res, next) {
  const isProd = process.env.NODE_ENV === "production";

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");

  if (isProd) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  return next();
}

export function noStoreHeaders(_req, res, next) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  return next();
}

export function createCsrfProtection(allowedOrigins) {
  const allowedSet = new Set(allowedOrigins.filter(Boolean));

  return function csrfProtection(req, res, next) {
    if (!MUTATING_METHODS.has(req.method)) {
      return next();
    }

    const origin = req.headers.origin;
    if (origin && !allowedSet.has(origin)) {
      return res.status(403).json({ message: "Origem não autorizada." });
    }

    const referer = req.headers.referer;
    if (!origin && referer) {
      try {
        const refererOrigin = new URL(referer).origin;
        if (!allowedSet.has(refererOrigin)) {
          return res.status(403).json({ message: "Origem de referência não autorizada." });
        }
      } catch {
        return res.status(403).json({ message: "Cabeçalho de referência inválido." });
      }
    }

    const requestedWith = req.headers["x-requested-with"];
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    const hasCustomHeader = requestedWith === "XMLHttpRequest";
    const hasJsonContentType = contentType.includes("application/json");

    if (!hasCustomHeader && !hasJsonContentType) {
      return res.status(403).json({ message: "Requisição rejeitada pela proteção CSRF." });
    }

    return next();
  };
}

export function requirePlainObjectBody(req, res, next) {
  if (
    req.method === "POST" ||
    req.method === "PUT" ||
    req.method === "PATCH"
  ) {
    if (req.body !== undefined && (typeof req.body !== "object" || req.body === null || Array.isArray(req.body))) {
      return res.status(400).json({ message: "Corpo da requisição inválido." });
    }
  }
  return next();
}
