function getClientKey(req) {
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function pruneMap(store, windowMs) {
  if (store.size <= 500) return;
  const cutoff = Date.now() - windowMs;
  for (const [key, list] of store.entries()) {
    const fresh = list.filter((ts) => ts > cutoff);
    if (fresh.length === 0) store.delete(key);
    else store.set(key, fresh);
  }
}

export function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    const cutoff = now - windowMs;
    const key = getClientKey(req);

    pruneMap(hits, windowMs);

    const recent = (hits.get(key) || []).filter((ts) => ts > cutoff);
    if (recent.length >= max) {
      const oldest = recent[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSeconds));
      hits.set(key, recent);
      return res.status(429).json({ message });
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
}

export function createLoginFailureLimiter({ windowMs = 15 * 60 * 1000, maxFailures = 5 } = {}) {
  const failures = new Map();

  return {
    check(req, res, next) {
      const now = Date.now();
      const cutoff = now - windowMs;
      const key = getClientKey(req);

      pruneMap(failures, windowMs);

      const recent = (failures.get(key) || []).filter((ts) => ts > cutoff);
      if (recent.length >= maxFailures) {
        const retryAfterSeconds = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
        res.setHeader("Retry-After", String(retryAfterSeconds));
        failures.set(key, recent);
        return res.status(429).json({
          message: "Muitas tentativas de login. Aguarde alguns minutos antes de tentar novamente."
        });
      }

      failures.set(key, recent);
      return next();
    },

    recordFailure(req) {
      const now = Date.now();
      const cutoff = now - windowMs;
      const key = getClientKey(req);
      const recent = (failures.get(key) || []).filter((ts) => ts > cutoff);
      recent.push(now);
      failures.set(key, recent);
    },

    clear(req) {
      failures.delete(getClientKey(req));
    }
  };
}

export const apiRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: "Limite de requisições excedido. Aguarde um instante e tente novamente."
});

export const quoteRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  max: 5,
  message: "Muitas solicitações. Aguarde um minuto antes de tentar novamente."
});

export const loginFailureLimiter = createLoginFailureLimiter({
  windowMs: 15 * 60 * 1000,
  maxFailures: 5
});
