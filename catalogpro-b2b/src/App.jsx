import { useEffect, useMemo, useState } from "react";
import AdminPage from "./admin/AdminPage";
import Header from "./components/Header";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import ProductModal from "./components/ProductModal";
import Filters from "./components/Filters";
import QuoteDrawer from "./components/QuoteDrawer";
import EmptyState from "./components/EmptyState";
import CommercialConditions from "./components/CommercialConditions";
import Footer from "./components/Footer";
import { products as fallbackProducts } from "./data/products";
import { createQuote, getProducts } from "./services/api";
import { useTranslation } from "./i18n/I18nContext";
import { getShortCategoryName, hasStudioPhoto } from "./utils/productMedia";

const CACHE_KEY = "novera_catalog_v3";
const CACHE_TTL = 5 * 60 * 1000;
const QUOTE_STORAGE_KEY = "novera_quote_items_v1";

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    return Date.now() - ts < CACHE_TTL ? data : null;
  } catch {
    return null;
  }
}

function writeCache(data) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {}
}

function readStoredQuoteItems() {
  try {
    const raw = localStorage.getItem(QUOTE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.id && Number(item.quantity) >= 1);
  } catch {
    return [];
  }
}

function writeStoredQuoteItems(items) {
  try {
    localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

function adaptProduct(apiProduct) {
  return {
    id: apiProduct.id,
    nome: apiProduct.name,
    categoria: apiProduct.category?.name || apiProduct.categoria,
    marca: apiProduct.brand?.name || apiProduct.marca,
    sku: apiProduct.sku,
    descricaoCurta: apiProduct.shortDescription || apiProduct.descricaoCurta,
    descricaoCompleta: apiProduct.fullDescription || apiProduct.descricaoCompleta,
    imagem: apiProduct.image || apiProduct.imagem,
    unidade: apiProduct.unit || apiProduct.unidade,
    embalagem: apiProduct.packaging || apiProduct.embalagem,
    quantidadeMinima: apiProduct.minQuantity || apiProduct.quantidadeMinima,
    disponibilidade: apiProduct.availability || apiProduct.disponibilidade,
    especificacoes: apiProduct.specifications || apiProduct.especificacoes || []
  };
}

function reconcileQuoteItems(items, catalog) {
  const bySku = new Map(catalog.map((product) => [product.sku, product]));
  return items
    .map((item) => {
      const match = bySku.get(item.sku);
      return match ? { ...match, quantity: item.quantity } : null;
    })
    .filter(Boolean);
}

function sortProductsForShowcase(list) {
  return [...list].sort((a, b) => {
    const photoDiff = Number(hasStudioPhoto(b)) - Number(hasStudioPhoto(a));
    if (photoDiff !== 0) return photoDiff;
    return String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR");
  });
}

function PublicCatalogApp() {
  const { t } = useTranslation();
  const initialCached = useMemo(() => readCache(), []);
  const initialProducts = useMemo(
    () => sortProductsForShowcase(initialCached?.products || fallbackProducts),
    [initialCached]
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quoteItems, setQuoteItems] = useState(() => readStoredQuoteItems());
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(
    () => initialCached?.categories || [...new Set(fallbackProducts.map((p) => p.categoria))].sort()
  );
  const [brands, setBrands] = useState(
    () => initialCached?.brands || [...new Set(fallbackProducts.map((p) => p.marca))].sort()
  );
  const [isSyncingApi, setIsSyncingApi] = useState(!initialCached);
  const [productsError, setProductsError] = useState("");
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteSuccessMessage, setQuoteSuccessMessage] = useState("");
  const [quoteErrorMessage, setQuoteErrorMessage] = useState("");
  const [quoteFeedbackMessage, setQuoteFeedbackMessage] = useState("");

  useEffect(() => {
    writeStoredQuoteItems(quoteItems);
  }, [quoteItems]);

  useEffect(() => {
    if (!quoteFeedbackMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setQuoteFeedbackMessage("");
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [quoteFeedbackMessage]);

  async function loadCatalog(silent = false) {
    if (!silent) {
      setIsSyncingApi(true);
      setProductsError("");
    }
    try {
      const apiProducts = await getProducts();
      const adapted = sortProductsForShowcase(apiProducts.map(adaptProduct));
      const cats = [...new Set(adapted.map((p) => p.categoria).filter(Boolean))].sort();
      const brs = [...new Set(adapted.map((p) => p.marca).filter(Boolean))].sort();
      setCatalogProducts(adapted);
      setQuoteItems((current) => reconcileQuoteItems(current, adapted));
      setCategories(cats);
      setBrands(brs);
      writeCache({ products: adapted, categories: cats, brands: brs });
      setProductsError("");
    } catch {
      if (!silent) {
        setProductsError(t.products_error);
      }
    } finally {
      if (!silent) setIsSyncingApi(false);
    }
  }

  useEffect(() => {
    if (initialCached) {
      loadCatalog(true);
    } else {
      loadCatalog(false);
    }
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    catalogProducts.forEach((product) => {
      counts.set(product.categoria, (counts.get(product.categoria) || 0) + 1);
    });
    return counts;
  }, [catalogProducts]);

  const quoteQuantityById = useMemo(() => {
    const map = new Map();
    quoteItems.forEach((item) => map.set(item.id, item.quantity));
    return map;
  }, [quoteItems]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return catalogProducts.filter((product) => {
      const matchesSearch = [
        product.nome,
        product.categoria,
        product.marca,
        product.sku,
        product.descricaoCurta
      ].some((value) => String(value || "").toLowerCase().includes(normalizedSearch));
      const matchesCategory = selectedCategory ? product.categoria === selectedCategory : true;
      const matchesBrand = selectedBrand ? product.marca === selectedBrand : true;

      return matchesSearch && matchesCategory && matchesBrand;
    });
  }, [catalogProducts, searchTerm, selectedCategory, selectedBrand]);

  const totalItems = useMemo(
    () => quoteItems.reduce((total, item) => total + item.quantity, 0),
    [quoteItems]
  );

  function addToQuote(product, quantityToAdd = 1) {
    const safeDelta = Math.max(1, Math.min(9999, Number(quantityToAdd) || 1));
    setQuoteSuccessMessage("");
    setQuoteErrorMessage("");
    setQuoteItems((current) => {
      const existingItem = current.find((item) => item.id === product.id);

      if (existingItem) {
        setQuoteFeedbackMessage(t.feedback_updated);
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(9999, item.quantity + safeDelta) }
            : item
        );
      }

      setQuoteFeedbackMessage(t.feedback_added);
      return [...current, { ...product, quantity: safeDelta }];
    });
  }

  function increaseQuantity(productId) {
    setQuoteItems((current) =>
      current.map((item) =>
        item.id === productId ? { ...item, quantity: Math.min(9999, item.quantity + 1) } : item
      )
    );
  }

  function decreaseQuantity(productId) {
    setQuoteItems((current) =>
      current
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function setQuantity(productId, quantity) {
    setQuoteItems((current) =>
      current.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  }

  function removeItem(productId) {
    setQuoteItems((current) => current.filter((item) => item.id !== productId));
  }

  function clearQuote() {
    setQuoteItems([]);
  }

  async function submitQuote(formData) {
    setIsSubmittingQuote(true);
    setQuoteSuccessMessage("");
    setQuoteErrorMessage("");

    const payload = {
      name: formData.nome,
      company: formData.empresa,
      cnpj: formData.cnpj,
      phone: formData.telefone,
      email: formData.email,
      deliveryMethod: formData.deliveryMethod,
      deliveryAddress: formData.deliveryAddress,
      urgency: formData.urgency,
      notes: formData.observacao,
      items: quoteItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity
      }))
    };

    try {
      const savedQuote = await createQuote(payload);
      setQuoteSuccessMessage(t.quote_success);
      setQuoteItems([]);
      return { ok: true, quote: savedQuote };
    } catch (error) {
      setQuoteErrorMessage(
        error.message || "Servidor temporariamente indisponível para gravar no banco."
      );
      return { ok: false, error };
    } finally {
      setIsSubmittingQuote(false);
    }
  }

  function clearFilters() {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedBrand("");
  }

  function openQuoteDrawer() {
    setQuoteFeedbackMessage("");
    setIsQuoteOpen(true);
  }

  return (
    <>
      <Header quoteCount={totalItems} onOpenQuote={openQuoteDrawer} />
      <main>
        <Hero
          catalogProducts={catalogProducts}
          categoriesCount={categories.length}
          quoteItems={quoteItems}
          onAddToQuote={addToQuote}
          onOpenQuote={openQuoteDrawer}
        />

        <section className="benefits" id="beneficios">
          <div>
            <span className="benefitIcon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                <path d="M16 16h5v5" />
              </svg>
            </span>
            <div>
              <strong>{t.benefit1_title}</strong>
              <p>{t.benefit1_desc}</p>
            </div>
          </div>
          <div>
            <span className="benefitIcon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <div>
              <strong>{t.benefit2_title}</strong>
              <p>{t.benefit2_desc}</p>
            </div>
          </div>
          <div>
            <span className="benefitIcon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
              </svg>
            </span>
            <div>
              <strong>{t.benefit3_title}</strong>
              <p>{t.benefit3_desc}</p>
            </div>
          </div>
        </section>

        <section className="howItWorks" id="como-funciona">
          <div className="howItWorksHeader">
            <p className="howItWorksTitle">{t.how_title}</p>
            <p className="howItWorksSubtitle">{t.how_subtitle}</p>
          </div>
          <ol className="steps">
            <li className="step">
              <span className="stepIcon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M16.5 16.5l4 4" />
                </svg>
              </span>
              <strong>{t.step1_title}</strong>
              <p>{t.step1_desc}</p>
            </li>
            <li className="step">
              <span className="stepIcon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
                </svg>
              </span>
              <strong>{t.step2_title}</strong>
              <p>{t.step2_desc}</p>
            </li>
            <li className="step">
              <span className="stepIcon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                  <rect x="8" y="2" width="8" height="4" rx="1" />
                  <path d="M9 12h6M9 16h4" />
                </svg>
              </span>
              <strong>{t.step3_title}</strong>
              <p>{t.step3_desc}</p>
            </li>
            <li className="step">
              <span className="stepIcon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </span>
              <strong>{t.step4_title}</strong>
              <p>{t.step4_desc}</p>
            </li>
          </ol>
        </section>

        <section className="catalog" id="catalogo">
          <div className="sectionHeader">
            <div>
              <span className="eyebrow eyebrow--light">{t.catalog_eyebrow}</span>
              <h2>{t.catalog_title}</h2>
            </div>
            <p>{t.catalog_found(filteredProducts.length)}</p>
          </div>

          {isSyncingApi && !productsError && (
            <div className="catalogSyncNotice" role="status" aria-live="polite">
              <span className="syncDot" aria-hidden="true" />
              <span>{t.catalog_syncing}</span>
            </div>
          )}

          {productsError && (
            <div className="catalogNotice" role="alert">
              <span>{productsError}</span>
              <button
                className="ghostButton compact"
                type="button"
                onClick={() => loadCatalog(false)}
              >
                {t.catalog_retry}
              </button>
            </div>
          )}

          <div className="categoryQuickBar" role="group" aria-label="Filtro rápido por categoria">
            <button
              type="button"
              className={`categoryChip ${selectedCategory === "" ? "is-active" : ""}`}
              onClick={() => setSelectedCategory("")}
            >
              {t.catalog_all_categories}
              <span>{catalogProducts.length}</span>
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`categoryChip ${selectedCategory === category ? "is-active" : ""}`}
                onClick={() => setSelectedCategory(selectedCategory === category ? "" : category)}
              >
                {getShortCategoryName(category)}
                <span>{categoryCounts.get(category) || 0}</span>
              </button>
            ))}
          </div>

          <Filters
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            selectedBrand={selectedBrand}
            categories={categories}
            brands={brands}
            onSearchChange={setSearchTerm}
            onCategoryChange={setSelectedCategory}
            onBrandChange={setSelectedBrand}
            onClear={clearFilters}
          />

          {filteredProducts.length > 0 ? (
            <div className="productGrid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  selectedQuantity={quoteQuantityById.get(product.id) || 0}
                  onViewDetails={setSelectedProduct}
                  onAddToQuote={addToQuote}
                />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </section>

        <CommercialConditions onOpenQuote={openQuoteDrawer} />
      </main>

      <Footer onOpenQuote={openQuoteDrawer} />

      {quoteFeedbackMessage && (
        <div className="quoteFeedback" role="status" aria-live="polite">
          <span>{quoteFeedbackMessage}</span>
          <button type="button" className="quoteFeedbackAction" onClick={openQuoteDrawer}>
            Ver lista ({totalItems})
          </button>
        </div>
      )}

      <ProductModal
        product={selectedProduct}
        selectedQuantity={selectedProduct ? quoteQuantityById.get(selectedProduct.id) || 0 : 0}
        onClose={() => setSelectedProduct(null)}
        onAddToQuote={addToQuote}
      />

      <QuoteDrawer
        isOpen={isQuoteOpen}
        quoteItems={quoteItems}
        totalItems={totalItems}
        onClose={() => setIsQuoteOpen(false)}
        onIncrease={increaseQuantity}
        onDecrease={decreaseQuantity}
        onSetQuantity={setQuantity}
        onRemove={removeItem}
        onClearQuote={clearQuote}
        onSubmitQuote={submitQuote}
        isSubmittingQuote={isSubmittingQuote}
        quoteSuccessMessage={quoteSuccessMessage}
        quoteErrorMessage={quoteErrorMessage}
      />
    </>
  );
}

function App() {
  if (window.location.pathname === "/admin") {
    return <AdminPage />;
  }

  return <PublicCatalogApp />;
}

export default App;
