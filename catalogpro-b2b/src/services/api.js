const API_BASE_URL = import.meta.env.PROD
  ? (import.meta.env.VITE_DIRECT_API_URL || "/api")
  : (import.meta.env.VITE_API_URL || "http://localhost:3333/api");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw new Error(errorBody?.message || "Erro ao conectar com a API.");
  }

  return response.json();
}

export function getProducts() {
  return request("/products");
}

export function getAdminProducts() {
  return request("/products?includeInactive=true");
}

export function createProduct(payload) {
  return request("/products", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateProduct(id, payload) {
  return request(`/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, {
    method: "DELETE"
  });
}

export function getCategories() {
  return request("/categories");
}

export function getBrands() {
  return request("/brands");
}

export function createQuote(payload) {
  return request("/quotes", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function loginAdmin(password) {
  return request("/auth/login", { method: "POST", body: JSON.stringify({ password }) });
}

export function logoutAdmin() {
  return request("/auth/logout", { method: "POST" });
}

export function checkAuth() {
  return request("/auth/check");
}

export function getQuotes() {
  return request("/quotes");
}

export function getQuoteById(id) {
  return request(`/quotes/${id}`);
}

export function updateQuoteStatus(id, status) {
  return request(`/quotes/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}
