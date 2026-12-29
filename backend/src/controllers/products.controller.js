import prisma from "../lib/prisma.js";
import { validateAdminSession } from "../lib/auth.js";

const ALLOWED_AVAILABILITIES = ["Disponível para cotação", "Sob consulta"];
const SHORT_CODE_REGEX = /^[A-Z0-9_-]{1,12}$/;
const SAFE_RELATIVE_IMAGE_REGEX = /^\/products\/[a-zA-Z0-9._-]+$/;
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const MAX_DATA_IMAGE_LENGTH = 180000;

function toSlug(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "geral";
}

function parseSpecifications(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      return raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    }
  }
  return [];
}

function formatProduct(product) {
  return {
    ...product,
    specifications: parseSpecifications(product.specifications)
  };
}

export function validateImageValue(rawImage) {
  if (!rawImage) {
    return { valid: true, value: "" };
  }

  const trimmed = String(rawImage).trim();

  if (trimmed.startsWith("data:image/")) {
    if (trimmed.length > MAX_DATA_IMAGE_LENGTH || !SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
      return { valid: false, error: "Imagem enviada inválida ou acima do limite (máx. 135 KB em WebP, JPG ou PNG)." };
    }
    return { valid: true, value: trimmed };
  }

  if (trimmed.length > 500) {
    return { valid: false, error: "URL da imagem muito longa (máx. 500 caracteres)." };
  }

  if (SHORT_CODE_REGEX.test(trimmed)) {
    return { valid: true, value: trimmed };
  }

  if (trimmed.startsWith("/")) {
    if (trimmed.includes("..") || !SAFE_RELATIVE_IMAGE_REGEX.test(trimmed)) {
      return { valid: false, error: "Caminho local de imagem inválido. Use /products/<arquivo>." };
    }
    return { valid: true, value: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    const isProd = process.env.NODE_ENV === "production";
    const allowedProtocols = isProd ? ["https:"] : ["https:", "http:"];
    if (!allowedProtocols.includes(parsed.protocol)) {
      return {
        valid: false,
        error: isProd
          ? "URL de imagem deve usar HTTPS ou caminho /products/..."
          : "URL de imagem deve usar HTTP/HTTPS ou caminho /products/..."
      };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, error: "URL de imagem inválida." };
  }
}

function validateProductPayload(body, isUpdate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Dados do produto inválidos." };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const sku = typeof body.sku === "string" ? body.sku.trim().toUpperCase() : "";
  const categoryName = typeof body.categoryName === "string" ? body.categoryName.trim() : "";
  const brandName = typeof body.brandName === "string" ? body.brandName.trim() : "";
  const shortDescription = typeof body.shortDescription === "string" ? body.shortDescription.trim() : "";
  const fullDescription = typeof body.fullDescription === "string" ? body.fullDescription.trim() : "";
  const unit = typeof body.unit === "string" ? body.unit.trim() : "";
  const packaging = typeof body.packaging === "string" ? body.packaging.trim() : "";
  const minQuantity = typeof body.minQuantity === "string" ? body.minQuantity.trim() : "";
  const availability = typeof body.availability === "string" ? body.availability.trim() : "";
  const rawImage = typeof body.image === "string" ? body.image.trim() : "";
  const specifications = parseSpecifications(body.specifications);

  if (!isUpdate) {
    if (!name || !sku || !categoryName || !brandName || !shortDescription || !unit) {
      return {
        error: "Preencha nome, SKU, categoria, marca, descrição curta e unidade."
      };
    }
  }

  if (name && name.length > 140) return { error: "Nome muito longo (máx. 140 caracteres)." };
  if (sku && sku.length > 40) return { error: "SKU muito longo (máx. 40 caracteres)." };
  if (categoryName && categoryName.length > 80) return { error: "Categoria muito longa (máx. 80 caracteres)." };
  if (brandName && brandName.length > 80) return { error: "Marca muito longa (máx. 80 caracteres)." };
  if (shortDescription && shortDescription.length > 260) return { error: "Descrição curta muito longa (máx. 260 caracteres)." };
  if (fullDescription && fullDescription.length > 1200) return { error: "Descrição completa muito longa (máx. 1200 caracteres)." };
  if (unit && unit.length > 40) return { error: "Unidade muito longa (máx. 40 caracteres)." };
  if (packaging && packaging.length > 120) return { error: "Embalagem muito longa (máx. 120 caracteres)." };
  if (minQuantity && minQuantity.length > 120) return { error: "Quantidade mínima muito longa (máx. 120 caracteres)." };
  if (availability && !ALLOWED_AVAILABILITIES.includes(availability)) {
    return { error: `Disponibilidade inválida. Use: ${ALLOWED_AVAILABILITIES.join(" ou ")}.` };
  }
  if (specifications.length > 20) {
    return { error: "Máximo de 20 especificações por produto." };
  }
  if (specifications.some((spec) => spec.length > 160)) {
    return { error: "Cada especificação deve ter no máximo 160 caracteres." };
  }

  const imageCheck = validateImageValue(rawImage);
  if (!imageCheck.valid) {
    return { error: imageCheck.error };
  }

  return {
    data: {
      name,
      sku,
      categoryName,
      brandName,
      shortDescription,
      fullDescription: fullDescription || shortDescription,
      unit,
      packaging: packaging || null,
      minQuantity: minQuantity || null,
      availability: availability || ALLOWED_AVAILABILITIES[0],
      image: imageCheck.value || sku.slice(0, 3) || "PRD",
      specifications,
      active: typeof body.active === "boolean" ? body.active : undefined
    }
  };
}

async function resolveCategoryId(name) {
  const slug = toSlug(name);
  const existing = await prisma.category.findFirst({
    where: { OR: [{ name }, { slug }] }
  });
  if (existing) return existing.id;
  const created = await prisma.category.create({ data: { name, slug } });
  return created.id;
}

async function resolveBrandId(name) {
  const slug = toSlug(name);
  const existing = await prisma.brand.findFirst({
    where: { OR: [{ name }, { slug }] }
  });
  if (existing) return existing.id;
  const created = await prisma.brand.create({ data: { name, slug } });
  return created.id;
}

export async function listProducts(request, response) {
  const includeInactive =
    request.query.includeInactive === "true" && (await validateAdminSession(request));

  const products = await prisma.product.findMany({
    where: includeInactive ? undefined : { active: true },
    include: {
      category: true,
      brand: true
    },
    orderBy: [{ active: "desc" }, { name: "asc" }]
  });

  return response.json(products.map(formatProduct));
}

export async function getProductById(request, response) {
  const productId = Number(request.params.id);

  if (!Number.isInteger(productId) || productId < 1) {
    return response.status(400).json({ message: "ID de produto inválido." });
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      category: true,
      brand: true
    }
  });

  if (!product || (!product.active && !(await validateAdminSession(request)))) {
    return response.status(404).json({ message: "Produto não encontrado." });
  }

  return response.json(formatProduct(product));
}

export async function createProduct(request, response) {
  const { data, error } = validateProductPayload(request.body, false);
  if (error) {
    return response.status(400).json({ message: error });
  }

  try {
    const [categoryId, brandId] = await Promise.all([
      resolveCategoryId(data.categoryName),
      resolveBrandId(data.brandName)
    ]);

    const created = await prisma.product.create({
      data: {
        name: data.name,
        sku: data.sku,
        shortDescription: data.shortDescription,
        fullDescription: data.fullDescription,
        image: data.image,
        specifications: JSON.stringify(data.specifications),
        unit: data.unit,
        packaging: data.packaging,
        minQuantity: data.minQuantity,
        availability: data.availability,
        active: data.active ?? true,
        categoryId,
        brandId
      },
      include: { category: true, brand: true }
    });

    return response.status(201).json(formatProduct(created));
  } catch (err) {
    if (err.code === "P2002") {
      return response.status(409).json({ message: "Já existe um produto cadastrado com este SKU." });
    }
    throw err;
  }
}

export async function updateProduct(request, response) {
  const productId = Number(request.params.id);
  if (!Number.isInteger(productId) || productId < 1) {
    return response.status(400).json({ message: "ID de produto inválido." });
  }

  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    return response.status(404).json({ message: "Produto não encontrado." });
  }

  const { data, error } = validateProductPayload(request.body, true);
  if (error) {
    return response.status(400).json({ message: error });
  }

  const updateData = {};
  if (typeof request.body.name === "string" && data.name) updateData.name = data.name;
  if (typeof request.body.sku === "string" && data.sku) updateData.sku = data.sku;
  if (typeof request.body.shortDescription === "string" && data.shortDescription) {
    updateData.shortDescription = data.shortDescription;
  }
  if (typeof request.body.fullDescription === "string") {
    updateData.fullDescription = data.fullDescription || existing.shortDescription;
  }
  if (typeof request.body.unit === "string" && data.unit) updateData.unit = data.unit;
  if (typeof request.body.packaging === "string") updateData.packaging = data.packaging;
  if (typeof request.body.minQuantity === "string") updateData.minQuantity = data.minQuantity;
  if (typeof request.body.availability === "string" && data.availability) {
    updateData.availability = data.availability;
  }
  if (typeof request.body.image === "string" && data.image) updateData.image = data.image;
  if (request.body.specifications !== undefined) {
    updateData.specifications = JSON.stringify(data.specifications);
  }
  if (typeof request.body.active === "boolean") updateData.active = request.body.active;

  if (typeof request.body.categoryName === "string" && data.categoryName) {
    updateData.categoryId = await resolveCategoryId(data.categoryName);
  }
  if (typeof request.body.brandName === "string" && data.brandName) {
    updateData.brandId = await resolveBrandId(data.brandName);
  }

  try {
    const updated = await prisma.product.update({
      where: { id: productId },
      data: updateData,
      include: { category: true, brand: true }
    });

    return response.json(formatProduct(updated));
  } catch (err) {
    if (err.code === "P2002") {
      return response.status(409).json({ message: "Já existe um produto cadastrado com este SKU." });
    }
    throw err;
  }
}

export async function deleteProduct(request, response) {
  const productId = Number(request.params.id);
  if (!Number.isInteger(productId) || productId < 1) {
    return response.status(400).json({ message: "ID de produto inválido." });
  }

  const existing = await prisma.product.findUnique({
    where: { id: productId },
    include: { _count: { select: { quoteItems: true } } }
  });

  if (!existing) {
    return response.status(404).json({ message: "Produto não encontrado." });
  }

  if (existing._count.quoteItems > 0) {
    const deactivated = await prisma.product.update({
      where: { id: productId },
      data: { active: false },
      include: { category: true, brand: true }
    });
    return response.json({
      deactivated: true,
      product: formatProduct(deactivated),
      message: "Produto possui cotações vinculadas e foi desativado do catálogo público."
    });
  }

  await prisma.product.delete({ where: { id: productId } });
  return response.json({ deleted: true, id: productId });
}
