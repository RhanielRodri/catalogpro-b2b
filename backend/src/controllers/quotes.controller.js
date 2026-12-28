import prisma from "../lib/prisma.js";

const allowedStatuses = ["NEW", "IN_REVIEW", "ANSWERED", "CLOSED"];
const allowedDeliveryMethods = ["ENTREGA", "RETIRADA"];
const allowedUrgencies = ["NORMAL", "URGENTE"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_QUOTES_LIMIT = 200;
const MAX_QUOTES_LIMIT = 500;

function includeQuoteRelations() {
  return {
    items: {
      include: {
        product: {
          include: {
            category: true,
            brand: true
          }
        }
      }
    }
  };
}

function validateQuotePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return "Dados da cotação inválidos.";
  }

  const {
    name,
    company,
    cnpj,
    phone,
    email,
    deliveryMethod,
    deliveryAddress,
    urgency,
    notes,
    items
  } = payload;

  if (
    typeof name !== "string" || !name.trim() ||
    typeof company !== "string" || !company.trim() ||
    typeof phone !== "string" || !phone.trim() ||
    typeof email !== "string" || !email.trim()
  ) {
    return "Campos obrigatórios ausentes: nome, empresa, telefone e e-mail.";
  }

  if (name.trim().length > 100) return "Nome muito longo (máx. 100 caracteres).";
  if (company.trim().length > 100) return "Empresa muito longa (máx. 100 caracteres).";
  if (cnpj && String(cnpj).trim().length > 25) return "CNPJ inválido.";
  if (phone.trim().length > 30) return "Telefone inválido.";
  if (email.trim().length > 150) return "E-mail inválido.";
  if (!EMAIL_REGEX.test(email.trim())) return "Formato de e-mail inválido.";
  if (deliveryMethod && !allowedDeliveryMethods.includes(String(deliveryMethod).trim())) {
    return `Modalidade de entrega inválida. Use: ${allowedDeliveryMethods.join(" ou ")}.`;
  }
  if (deliveryAddress && String(deliveryAddress).trim().length > 200) {
    return "Endereço ou cidade de entrega muito longo (máx. 200 caracteres).";
  }
  if (urgency && !allowedUrgencies.includes(String(urgency).trim())) {
    return `Urgência inválida. Use: ${allowedUrgencies.join(" ou ")}.`;
  }
  if (notes && String(notes).trim().length > 500) return "Observação muito longa (máx. 500 caracteres).";

  if (!Array.isArray(items) || items.length === 0) {
    return "A cotação precisa ter pelo menos um item.";
  }

  if (items.length > 50) {
    return "Número máximo de itens por cotação é 50.";
  }

  const hasInvalidItem = items.some((item) => {
    const qty = Number(item?.quantity);
    return !Number.isInteger(Number(item?.productId)) || !Number.isInteger(qty) || qty < 1 || qty > 9999;
  });

  if (hasInvalidItem) {
    return "Itens precisam ter productId válido e quantidade entre 1 e 9999.";
  }

  return null;
}

export async function createQuote(request, response) {
  const validationError = validateQuotePayload(request.body);

  if (validationError) {
    return response.status(400).json({ message: validationError });
  }

  const productIds = request.body.items.map((item) => Number(item.productId));
  const uniqueIds = [...new Set(productIds)];
  const existingProducts = await prisma.product.findMany({
    where: { id: { in: uniqueIds }, active: true }
  });

  if (existingProducts.length !== uniqueIds.length) {
    return response.status(400).json({ message: "Um ou mais produtos não existem ou estão inativos." });
  }

  const deliveryMethod = allowedDeliveryMethods.includes(request.body.deliveryMethod)
    ? request.body.deliveryMethod
    : "ENTREGA";
  const urgency = allowedUrgencies.includes(request.body.urgency)
    ? request.body.urgency
    : "NORMAL";

  const quote = await prisma.quoteRequest.create({
    data: {
      name: request.body.name.trim(),
      company: request.body.company.trim(),
      cnpj: request.body.cnpj ? String(request.body.cnpj).trim() || null : null,
      phone: request.body.phone.trim(),
      email: request.body.email.trim(),
      deliveryMethod,
      deliveryAddress:
        deliveryMethod === "ENTREGA" && request.body.deliveryAddress
          ? String(request.body.deliveryAddress).trim() || null
          : null,
      urgency,
      notes: request.body.notes ? String(request.body.notes).trim() || null : null,
      status: "NEW",
      items: {
        create: request.body.items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity)
        }))
      }
    },
    include: includeQuoteRelations()
  });

  return response.status(201).json(quote);
}

export async function listQuotes(request, response) {
  const requestedLimit = Number(request.query?.limit);
  const take =
    Number.isInteger(requestedLimit) && requestedLimit >= 1
      ? Math.min(requestedLimit, MAX_QUOTES_LIMIT)
      : DEFAULT_QUOTES_LIMIT;

  const quotes = await prisma.quoteRequest.findMany({
    include: includeQuoteRelations(),
    orderBy: { createdAt: "desc" },
    take
  });

  return response.json(quotes);
}

export async function getQuoteById(request, response) {
  const quoteId = Number(request.params.id);

  if (!Number.isInteger(quoteId) || quoteId < 1) {
    return response.status(400).json({ message: "ID de cotação inválido." });
  }

  const quote = await prisma.quoteRequest.findUnique({
    where: { id: quoteId },
    include: includeQuoteRelations()
  });

  if (!quote) {
    return response.status(404).json({ message: "Cotação não encontrada." });
  }

  return response.json(quote);
}

export async function updateQuoteStatus(request, response) {
  const quoteId = Number(request.params.id);
  const status = typeof request.body?.status === "string" ? request.body.status.trim() : "";

  if (!Number.isInteger(quoteId) || quoteId < 1) {
    return response.status(400).json({ message: "ID de cotação inválido." });
  }

  if (!allowedStatuses.includes(status)) {
    return response.status(400).json({
      message: `Status inválido. Use: ${allowedStatuses.join(", ")}.`
    });
  }

  try {
    const quote = await prisma.quoteRequest.update({
      where: { id: quoteId },
      data: { status },
      include: includeQuoteRelations()
    });

    return response.json(quote);
  } catch (error) {
    if (error.code === "P2025") {
      return response.status(404).json({ message: "Cotação não encontrada." });
    }

    throw error;
  }
}
