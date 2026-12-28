const STUDIO_PHOTOS_BY_SKU = {
  "NV-FIX-001": "/products/nv-fix-001.webp",
  "NV-FIX-002": "/products/nv-fix-002.webp",
  "NV-FIX-003": "/products/nv-fix-003.webp",
  "NV-FIX-004": "/products/nv-fix-004.webp",
  "NV-EPI-005": "/products/nv-epi-005.webp",
  "NV-EPI-006": "/products/nv-epi-006.webp",
  "NV-EPI-007": "/products/nv-epi-007.webp",
  "NV-EPI-008": "/products/nv-epi-008.webp",
  "NV-LUB-009": "/products/nv-lub-009.webp",
  "NV-LUB-010": "/products/nv-lub-010.webp",
  "NV-LUB-011": "/products/nv-lub-011.webp",
  "NV-LUB-012": "/products/nv-lub-012.webp",
  "NV-FER-013": "/products/nv-fer-013.webp",
  "NV-FER-014": "/products/nv-fer-014.webp",
  "NV-FER-015": "/products/nv-fer-015.webp",
  "NV-FER-016": "/products/nv-fer-016.webp",
  "NV-VED-017": "/products/nv-ved-017.webp",
  "NV-VED-018": "/products/nv-ved-018.webp",
  "NV-VED-019": "/products/nv-ved-019.webp",
  "NV-VED-020": "/products/nv-ved-020.webp",
  "NV-ELE-021": "/products/nv-ele-021.webp",
  "NV-ELE-022": "/products/nv-ele-022.webp",
  "NV-ELE-023": "/products/nv-ele-023.webp",
  "NV-ELE-024": "/products/nv-ele-024.webp",
};

const CATEGORY_SHORT_LABELS = {
  "Fixação e Elementos de Máquinas": "Fixação",
  "Segurança do Trabalho": "EPIs",
  "Lubrificantes e Fluidos Industriais": "Lubrificantes",
  "Ferramentas Manuais e Elétricas": "Ferramentas",
  "Vedação, Mangueiras e Conexões": "Vedação",
  "Elétrica e Automação Industrial": "Elétrica",
};

function isValidImageSource(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

export function resolveProductImage(product) {
  if (!product) return null;
  const rawImage = product.imagem || product.image;
  if (isValidImageSource(rawImage)) {
    return rawImage.trim();
  }
  const normalizedSku = String(product.sku || "").trim().toUpperCase();
  return STUDIO_PHOTOS_BY_SKU[normalizedSku] || null;
}

export function hasStudioPhoto(product) {
  return Boolean(resolveProductImage(product));
}

export function getShortCategoryName(category) {
  return CATEGORY_SHORT_LABELS[category] || category || "Industrial";
}
