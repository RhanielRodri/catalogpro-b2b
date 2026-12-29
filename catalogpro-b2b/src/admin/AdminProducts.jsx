import { useMemo, useRef, useState } from "react";
import ProductVisual from "../components/ProductVisual";
import { STUDIO_PHOTO_GALLERY, compressImageFileToDataUrl } from "../utils/productMedia";

const emptyProductForm = {
  name: "",
  sku: "",
  categoryName: "",
  brandName: "",
  unit: "Unidade",
  packaging: "",
  minQuantity: "",
  availability: "Disponível para cotação",
  image: "",
  shortDescription: "",
  fullDescription: "",
  specificationsText: "",
  active: true
};

function isEditableImageUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

function toFormState(product) {
  return {
    name: product.name || "",
    sku: product.sku || "",
    categoryName: product.category?.name || "",
    brandName: product.brand?.name || "",
    unit: product.unit || "Unidade",
    packaging: product.packaging || "",
    minQuantity: product.minQuantity || "",
    availability: product.availability || "Disponível para cotação",
    image: isEditableImageUrl(product.image) ? product.image : "",
    shortDescription: product.shortDescription || "",
    fullDescription: product.fullDescription || "",
    specificationsText: Array.isArray(product.specifications)
      ? product.specifications.join("\n")
      : "",
    active: product.active !== false
  };
}

function AdminProducts({
  products,
  isLoading,
  isSaving,
  onCreateProduct,
  onUpdateProduct,
  onToggleActive,
  onDeleteProduct
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(emptyProductForm);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  const categoriesList = useMemo(
    () => [...new Set(products.map((p) => p.category?.name).filter(Boolean))].sort(),
    [products]
  );

  const brandsList = useMemo(
    () => [...new Set(products.map((p) => p.brand?.name).filter(Boolean))].sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const matchesStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "ACTIVE"
            ? product.active !== false
            : product.active === false;

      const matchesSearch =
        !query ||
        [product.name, product.sku, product.category?.name, product.brand?.name]
          .some((field) => String(field || "").toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [products, searchTerm, statusFilter]);

  function startNewProduct() {
    setEditingId(null);
    setFormState(emptyProductForm);
    setFormError("");
    setFormSuccess("");
  }

  function startEditProduct(product) {
    setEditingId(product.id);
    setFormState(toFormState(product));
    setFormError("");
    setFormSuccess("");
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormState((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handlePhotoUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFormError("");
    setIsUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setFormState((current) => ({ ...current, image: dataUrl }));
      setIsGalleryOpen(false);
    } catch (error) {
      setFormError(error.message || "Não foi possível processar a foto.");
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (
      !formState.name.trim() ||
      !formState.sku.trim() ||
      !formState.categoryName.trim() ||
      !formState.brandName.trim() ||
      !formState.shortDescription.trim() ||
      !formState.unit.trim()
    ) {
      setFormError("Preencha nome, SKU, categoria, marca, unidade e descrição curta.");
      return;
    }

    const payload = {
      name: formState.name.trim(),
      sku: formState.sku.trim().toUpperCase(),
      categoryName: formState.categoryName.trim(),
      brandName: formState.brandName.trim(),
      unit: formState.unit.trim(),
      packaging: formState.packaging.trim(),
      minQuantity: formState.minQuantity.trim(),
      availability: formState.availability,
      shortDescription: formState.shortDescription.trim(),
      fullDescription: formState.fullDescription.trim() || formState.shortDescription.trim(),
      specifications: formState.specificationsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
      active: formState.active
    };

    if (formState.image.trim()) {
      payload.image = formState.image.trim();
    }

    try {
      if (editingId) {
        await onUpdateProduct(editingId, payload);
        setFormSuccess("Produto atualizado com sucesso.");
      } else {
        const created = await onCreateProduct(payload);
        setEditingId(created.id);
        setFormState(toFormState(created));
        setFormSuccess("Produto cadastrado no catálogo.");
      }
    } catch (error) {
      setFormError(error.message || "Não foi possível salvar o produto.");
    }
  }

  async function handleRemove(product) {
    setFormError("");
    setFormSuccess("");
    const confirmed = window.confirm(
      `Remover "${product.name}"? Se já houver cotações vinculadas, ele será apenas desativado.`
    );
    if (!confirmed) return;

    try {
      const result = await onDeleteProduct(product.id);
      if (editingId === product.id && result?.deleted) {
        startNewProduct();
      }
      setFormSuccess(
        result?.deactivated
          ? result.message
          : "Produto removido do catálogo."
      );
    } catch (error) {
      setFormError(error.message || "Não foi possível remover o produto.");
    }
  }

  if (isLoading) {
    return <section className="admin-panel admin-loading">Carregando produtos...</section>;
  }

  return (
    <div className="admin-layout admin-layout--products">
      <section className="admin-panel">
        <div className="admin-panelHeader">
          <div>
            <span className="admin-eyebrow">Catálogo</span>
            <h2>Produtos cadastrados</h2>
          </div>
          <button className="admin-primaryButton" type="button" onClick={startNewProduct}>
            + Novo produto
          </button>
        </div>

        <div className="admin-toolbar">
          <input
            className="admin-searchInput"
            type="search"
            placeholder="Buscar por nome, SKU, categoria ou marca..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <div className="admin-pills" role="group" aria-label="Filtrar produtos">
            {[
              { value: "ALL", label: `Todos (${products.length})` },
              { value: "ACTIVE", label: "Ativos" },
              { value: "INACTIVE", label: "Inativos" }
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                className={`admin-pill ${statusFilter === option.value ? "is-active" : ""}`}
                onClick={() => setStatusFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="admin-empty">
            <strong>Nenhum produto encontrado</strong>
            <p>Ajuste a busca ou cadastre um novo item no formulário ao lado.</p>
          </div>
        ) : (
          <div className="admin-tableWrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria / Marca</th>
                  <th>Embalagem</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className={editingId === product.id ? "is-selected" : ""}
                  >
                    <td data-label="Produto">
                      <div className="admin-productLead">
                        <span className="admin-productThumb">
                          <ProductVisual product={product} variant="thumb" />
                        </span>
                        <div>
                          <strong className="admin-rowCompany">{product.name}</strong>
                          <span className="admin-itemMeta">
                            <span className="skuValue">{product.sku}</span> · {product.availability}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Categoria / Marca">
                      <span>{product.category?.name}</span>
                      <span className="admin-itemMeta">{product.brand?.name}</span>
                    </td>
                    <td data-label="Embalagem">
                      <span>{product.packaging || product.unit}</span>
                      {product.minQuantity && (
                        <span className="admin-itemMeta">{product.minQuantity}</span>
                      )}
                    </td>
                    <td data-label="Status">
                      <span
                        className={`admin-status ${product.active !== false ? "admin-status-ANSWERED" : "admin-status-CLOSED"}`}
                      >
                        {product.active !== false ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td data-label="Ações">
                      <div className="admin-rowActions">
                        <button
                          className="admin-secondaryButton"
                          type="button"
                          onClick={() => startEditProduct(product)}
                        >
                          Editar
                        </button>
                        <button
                          className="admin-secondaryButton"
                          type="button"
                          disabled={isSaving}
                          onClick={() => onToggleActive(product)}
                        >
                          {product.active !== false ? "Desativar" : "Ativar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <aside className="admin-panel admin-details">
        <div className="admin-panelHeader">
          <div>
            <span className="admin-eyebrow">{editingId ? `Editando #${editingId}` : "Cadastro"}</span>
            <h2>{editingId ? formState.name || "Editar produto" : "Novo produto"}</h2>
          </div>
          {editingId && (
            <button className="admin-secondaryButton" type="button" onClick={startNewProduct}>
              Limpar
            </button>
          )}
        </div>

        {formSuccess && <p className="admin-success" role="status">{formSuccess}</p>}
        {formError && <p className="admin-error" role="alert">{formError}</p>}

        <form className="admin-productForm" onSubmit={handleSubmit}>
          <label>
            Nome do produto *
            <input name="name" value={formState.name} onChange={handleChange} placeholder="Ex.: Parafuso Sextavado Inox M10" />
          </label>

          <div className="admin-formRow">
            <label>
              SKU *
              <input name="sku" value={formState.sku} onChange={handleChange} placeholder="Ex.: NV-FIX-025" />
            </label>
            <label>
              Unidade *
              <input name="unit" value={formState.unit} onChange={handleChange} placeholder="Peça, Par, Litro..." />
            </label>
          </div>

          <div className="admin-formRow">
            <label>
              Categoria *
              <input
                name="categoryName"
                list="novera-categories-list"
                value={formState.categoryName}
                onChange={handleChange}
                placeholder="Selecione ou digite..."
              />
              <datalist id="novera-categories-list">
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </label>
            <label>
              Marca *
              <input
                name="brandName"
                list="novera-brands-list"
                value={formState.brandName}
                onChange={handleChange}
                placeholder="Selecione ou digite..."
              />
              <datalist id="novera-brands-list">
                {brandsList.map((brandName) => (
                  <option key={brandName} value={brandName} />
                ))}
              </datalist>
            </label>
          </div>

          <div className="admin-formRow">
            <label>
              Embalagem
              <input name="packaging" value={formState.packaging} onChange={handleChange} placeholder="Ex.: Caixa com 200 peças" />
            </label>
            <label>
              Quantidade mínima
              <input name="minQuantity" value={formState.minQuantity} onChange={handleChange} placeholder="Ex.: Pedido mínimo: 1 caixa" />
            </label>
          </div>

          <label>
            Disponibilidade
            <select name="availability" value={formState.availability} onChange={handleChange}>
              <option value="Disponível para cotação">Disponível para cotação</option>
              <option value="Sob consulta">Sob consulta</option>
            </select>
          </label>

          <div className="admin-photoField">
            <span className="admin-photoFieldLabel">Foto do produto</span>
            <div className="admin-photoRow">
              <div className="admin-photoPreview">
                <ProductVisual
                  product={{
                    name: formState.name,
                    sku: formState.sku,
                    category: { name: formState.categoryName },
                    brand: { name: formState.brandName },
                    image: formState.image
                  }}
                  variant="thumb"
                />
              </div>
              <div className="admin-photoControls">
                <div className="admin-photoButtons">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    hidden
                  />
                  <button
                    type="button"
                    className="admin-secondaryButton"
                    disabled={isUploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {isUploadingPhoto ? "Otimizando..." : "Enviar foto (PC/celular)"}
                  </button>
                  <button
                    type="button"
                    className="admin-secondaryButton"
                    onClick={() => setIsGalleryOpen((current) => !current)}
                  >
                    {isGalleryOpen ? "Fechar galeria" : "Galeria pronta"}
                  </button>
                  {formState.image && (
                    <button
                      type="button"
                      className="admin-secondaryButton"
                      onClick={() => setFormState((current) => ({ ...current, image: "" }))}
                    >
                      Remover
                    </button>
                  )}
                </div>
                <input
                  name="image"
                  value={formState.image.startsWith("data:image/") ? "" : formState.image}
                  onChange={handleChange}
                  placeholder={
                    formState.image.startsWith("data:image/")
                      ? "Foto enviada e otimizada em WebP pronta para salvar"
                      : "Ou cole URL HTTPS / /products/..."
                  }
                />
              </div>
            </div>

            {isGalleryOpen && (
              <div className="admin-photoGallery" role="group" aria-label="Galeria pronta de produtos">
                {STUDIO_PHOTO_GALLERY.map((item) => (
                  <button
                    key={item.sku}
                    type="button"
                    className={`admin-photoGalleryItem ${formState.image === item.path ? "is-selected" : ""}`}
                    onClick={() => {
                      setFormState((current) => ({ ...current, image: item.path }));
                      setIsGalleryOpen(false);
                    }}
                    title={item.sku}
                  >
                    <img src={item.path} alt={item.sku} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <label>
            Descrição curta *
            <input
              name="shortDescription"
              value={formState.shortDescription}
              onChange={handleChange}
              placeholder="Resumo de 1 linha exibido no card"
            />
          </label>

          <label>
            Descrição completa
            <textarea
              name="fullDescription"
              rows="3"
              value={formState.fullDescription}
              onChange={handleChange}
              placeholder="Detalhes técnicos de aplicação e uso..."
            />
          </label>

          <label>
            Especificações técnicas (1 por linha)
            <textarea
              name="specificationsText"
              rows="4"
              value={formState.specificationsText}
              onChange={handleChange}
              placeholder={"Rosca M10 x 50mm\nAço inoxidável A2\nPadrão DIN 933"}
            />
          </label>

          <label className="admin-checkboxLabel">
            <input type="checkbox" name="active" checked={formState.active} onChange={handleChange} />
            Exibir no catálogo público
          </label>

          <div className="admin-productFormActions">
            <button className="admin-primaryButton" type="submit" disabled={isSaving}>
              {isSaving ? "Salvando..." : editingId ? "Salvar alterações" : "Cadastrar produto"}
            </button>
            {editingId && (
              <button
                className="admin-dangerButton"
                type="button"
                disabled={isSaving}
                onClick={() => {
                  const target = products.find((p) => p.id === editingId);
                  if (target) handleRemove(target);
                }}
              >
                Remover
              </button>
            )}
          </div>
        </form>
      </aside>
    </div>
  );
}

export default AdminProducts;
