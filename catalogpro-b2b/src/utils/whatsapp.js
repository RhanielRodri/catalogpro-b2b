import brand from "../config/brand.js";

const WHATSAPP_NUMBER = brand.contacts.whatsapp;

function normalizeBrazilianPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function buildWhatsAppMessage(formData, quoteItems, quoteId = null) {
  const itemsText = quoteItems
    .map((item) => {
      const pack = item.embalagem ? ` (${item.embalagem})` : "";
      return `${item.quantity}x ${item.nome} — SKU: ${item.sku} — ${item.unidade}${pack}`;
    })
    .join("\n");

  const header = quoteId
    ? `Olá! Acabei de registrar a cotação #${quoteId} no catálogo da ${brand.shortName}:`
    : `Olá! Gostaria de solicitar uma cotação técnica na ${brand.shortName}:`;

  const lines = [
    header,
    "",
    `Nome: ${formData.nome}`,
    `Empresa: ${formData.empresa}`,
    formData.cnpj ? `CNPJ: ${formData.cnpj}` : null,
    `Telefone: ${formData.telefone}`,
    `E-mail: ${formData.email}`,
    `Modalidade: ${formData.deliveryMethod === "RETIRADA" ? "Retirada no local" : "Entrega"}`,
    formData.deliveryMethod !== "RETIRADA" && formData.deliveryAddress
      ? `Destino: ${formData.deliveryAddress}`
      : null,
    `Urgência: ${formData.urgency === "URGENTE" ? "Urgente" : "Normal"}`,
    "",
    "Itens:",
    itemsText,
    "",
    "Observação:",
    formData.observacao || "Sem observações."
  ].filter((line) => line !== null);

  return lines.join("\n");
}

export function buildWhatsAppUrl(formData, quoteItems, quoteId = null) {
  const message = buildWhatsAppMessage(formData, quoteItems, quoteId);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildAdminReplyWhatsAppUrl(quote) {
  const phone = normalizeBrazilianPhone(quote?.phone);
  if (!phone) return null;

  const itemsText = (quote.items || [])
    .map((item) => `• ${item.quantity}x ${item.product?.name || "Item"} (${item.product?.sku || "SKU"})`)
    .join("\n");

  const message = [
    `Olá, ${quote.name}! Aqui é da equipe comercial da ${brand.shortName}.`,
    `Recebemos a sua solicitação de cotação #${quote.id} (${quote.company}):`,
    "",
    itemsText,
    "",
    "Já estou levantando as condições comerciais e o prazo de entrega pra te retornar."
  ].join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
