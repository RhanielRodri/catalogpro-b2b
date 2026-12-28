import { useEffect, useMemo, useState } from "react";
import AdminDashboard from "./AdminDashboard";
import AdminLogin from "./AdminLogin";
import AdminProducts from "./AdminProducts";
import QuoteDetails from "./QuoteDetails";
import QuotesTable from "./QuotesTable";
import {
  checkAuth,
  createProduct,
  deleteProduct,
  getAdminProducts,
  getQuoteById,
  getQuotes,
  logoutAdmin,
  updateProduct,
  updateQuoteStatus
} from "../services/api";
import brand from "../config/brand";
import NoveraLogo from "../components/NoveraLogo";
import "./admin.css";

function clearPublicCatalogCache() {
  try {
    sessionStorage.removeItem("novera_catalog_v2");
    sessionStorage.removeItem("novera_catalog_v3");
  } catch {}
}

function AdminPage() {
  const [authStatus, setAuthStatus] = useState("checking");
  const [activeTab, setActiveTab] = useState("quotes");
  const [quotes, setQuotes] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [quoteSearch, setQuoteSearch] = useState("");
  const [quoteStatusFilter, setQuoteStatusFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedQuoteId = selectedQuote?.id || null;

  const filteredQuotes = useMemo(() => {
    const query = quoteSearch.trim().toLowerCase();
    return [...quotes]
      .filter((quote) => {
        const matchesStatus =
          quoteStatusFilter === "ALL" ? true : quote.status === quoteStatusFilter;
        const matchesQuery =
          !query ||
          [quote.company, quote.name, quote.cnpj, quote.email, String(quote.id)]
            .some((field) => String(field || "").toLowerCase().includes(query));
        return matchesStatus && matchesQuery;
      })
      .sort((current, next) => new Date(next.createdAt) - new Date(current.createdAt));
  }, [quotes, quoteSearch, quoteStatusFilter]);

  useEffect(() => {
    checkAuth()
      .then(() => {
        setAuthStatus("authenticated");
        loadAll();
      })
      .catch(() => {
        setAuthStatus("unauthenticated");
      });
  }, []);

  async function loadAll() {
    await Promise.all([loadQuotes(), loadProducts()]);
  }

  async function loadQuotes() {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const data = await getQuotes();
      setQuotes(data);
      setSelectedQuote((current) => {
        if (!current) return data[0] || null;
        return data.find((quote) => quote.id === current.id) || data[0] || null;
      });
    } catch {
      setErrorMessage(
        "Não foi possível conectar à API agora. Aguarde alguns segundos e clique em Recarregar."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function loadProducts() {
    setIsLoadingProducts(true);
    try {
      const data = await getAdminProducts();
      setProducts(data);
    } catch {
      setErrorMessage(
        "Não foi possível carregar os produtos do servidor agora."
      );
    } finally {
      setIsLoadingProducts(false);
    }
  }

  async function selectQuote(quote) {
    setIsLoadingDetails(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const data = await getQuoteById(quote.id);
      setSelectedQuote(data);
    } catch {
      setErrorMessage("Não foi possível carregar os detalhes agora. Tente recarregar em alguns segundos.");
    } finally {
      setIsLoadingDetails(false);
    }
  }

  async function handleUpdateStatus(quoteId, status) {
    setIsUpdating(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const updatedQuote = await updateQuoteStatus(quoteId, status);
      setSelectedQuote(updatedQuote);
      setQuotes((current) =>
        current.map((quote) => (quote.id === updatedQuote.id ? updatedQuote : quote))
      );
      setSuccessMessage("Status atualizado com sucesso.");
    } catch (error) {
      setErrorMessage(error.message || "Não foi possível atualizar o status.");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleCreateProduct(payload) {
    setIsSavingProduct(true);
    try {
      const created = await createProduct(payload);
      setProducts((current) => [created, ...current]);
      clearPublicCatalogCache();
      return created;
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function handleUpdateProduct(id, payload) {
    setIsSavingProduct(true);
    try {
      const updated = await updateProduct(id, payload);
      setProducts((current) => current.map((p) => (p.id === updated.id ? updated : p)));
      clearPublicCatalogCache();
      return updated;
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function handleToggleActive(product) {
    await handleUpdateProduct(product.id, { active: product.active === false });
  }

  async function handleDeleteProduct(id) {
    setIsSavingProduct(true);
    try {
      const result = await deleteProduct(id);
      if (result?.deactivated && result.product) {
        setProducts((current) =>
          current.map((p) => (p.id === result.product.id ? result.product : p))
        );
      } else {
        setProducts((current) => current.filter((p) => p.id !== id));
      }
      clearPublicCatalogCache();
      return result;
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function handleLogout() {
    try {
      await logoutAdmin();
    } finally {
      setAuthStatus("unauthenticated");
      setQuotes([]);
      setProducts([]);
      setSelectedQuote(null);
    }
  }

  if (authStatus === "checking") {
    return (
      <div className="admin-login-page">
        <p className="admin-login-checking">Verificando acesso...</p>
      </div>
    );
  }

  if (authStatus === "unauthenticated") {
    return (
      <AdminLogin
        onLogin={() => {
          setAuthStatus("authenticated");
          loadAll();
        }}
      />
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <a className="admin-brand" href="/" aria-label={`${brand.name} — catálogo`}>
          <NoveraLogo subtitle="Painel comercial" theme="light" size={36} />
        </a>
        <div className="admin-headerActions">
          <button
            className="admin-secondaryButton"
            type="button"
            onClick={activeTab === "quotes" ? loadQuotes : loadProducts}
          >
            Recarregar
          </button>
          <button className="admin-secondaryButton" type="button" onClick={handleLogout}>
            Sair
          </button>
          <a className="admin-primaryButton" href="/">
            Ver catálogo
          </a>
        </div>
      </header>

      <section className="admin-hero">
        <div>
          <span className="admin-eyebrow">Painel administrativo</span>
          <h1>{activeTab === "quotes" ? "Solicitações de orçamento" : "Gestão do catálogo"}</h1>
          <p>
            {activeTab === "quotes"
              ? "Acompanhe pedidos recebidos, filtre por status e responda direto no WhatsApp."
              : "Cadastre, edite e ative ou desative produtos exibidos no catálogo B2B."}
          </p>
          <div className="admin-tabs" role="tablist" aria-label="Seções do painel">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "quotes"}
              className={`admin-tab ${activeTab === "quotes" ? "is-active" : ""}`}
              onClick={() => setActiveTab("quotes")}
            >
              Cotações ({quotes.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "products"}
              className={`admin-tab ${activeTab === "products" ? "is-active" : ""}`}
              onClick={() => setActiveTab("products")}
            >
              Produtos ({products.length})
            </button>
          </div>
        </div>
      </section>

      {errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}

      {activeTab === "quotes" ? (
        isLoading ? (
          <section className="admin-panel admin-loading">Carregando cotações...</section>
        ) : (
          <>
            <AdminDashboard quotes={quotes} />

            <div className="admin-layout">
              <QuotesTable
                quotes={filteredQuotes}
                totalQuotes={quotes.length}
                searchTerm={quoteSearch}
                statusFilter={quoteStatusFilter}
                onSearchChange={setQuoteSearch}
                onStatusFilterChange={setQuoteStatusFilter}
                selectedQuoteId={selectedQuoteId}
                onSelectQuote={selectQuote}
              />
              {isLoadingDetails ? (
                <aside className="admin-panel admin-details admin-loading">Carregando detalhes...</aside>
              ) : (
                <QuoteDetails
                  quote={selectedQuote}
                  isUpdating={isUpdating}
                  successMessage={successMessage}
                  errorMessage=""
                  onUpdateStatus={handleUpdateStatus}
                />
              )}
            </div>
          </>
        )
      ) : (
        <div className="admin-productsWrap">
          <AdminProducts
            products={products}
            isLoading={isLoadingProducts}
            isSaving={isSavingProduct}
            onCreateProduct={handleCreateProduct}
            onUpdateProduct={handleUpdateProduct}
            onToggleActive={handleToggleActive}
            onDeleteProduct={handleDeleteProduct}
          />
        </div>
      )}
    </main>
  );
}

export default AdminPage;
