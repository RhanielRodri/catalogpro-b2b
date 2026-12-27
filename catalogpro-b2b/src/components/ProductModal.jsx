import { useEffect } from "react";
import { useTranslation } from "../i18n/I18nContext";
import ProductIcon from "./ProductIcon";

function ProductModal({ product, onClose, onAddToQuote }) {
  const { t } = useTranslation();

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!product) {
    return null;
  }

  function handleAddToQuote() {
    onAddToQuote(product);
    onClose();
  }

  return (
    <div className="modalOverlay" role="presentation" onMouseDown={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="iconButton closeButton" type="button" onClick={onClose} aria-label={t.modal_close_aria}>
          ×
        </button>
        <div className="modalImage" aria-hidden="true">
          <ProductIcon category={product.categoria} size={48} />
        </div>
        <div className="modalContent">
          <span className="tag">{product.categoria}</span>
          <h2 id="product-modal-title">{product.nome}</h2>
          <p>{product.descricaoCompleta}</p>
          <dl className="modalFacts">
            <div>
              <dt>{t.modal_brand}</dt>
              <dd>{product.marca}</dd>
            </div>
            <div>
              <dt>{t.modal_sku}</dt>
              <dd>{product.sku}</dd>
            </div>
            <div>
              <dt>{t.modal_unit}</dt>
              <dd>{product.unidade}</dd>
            </div>
            {product.embalagem && (
              <div>
                <dt>{t.modal_packaging}</dt>
                <dd>{product.embalagem}</dd>
              </div>
            )}
            {product.quantidadeMinima && (
              <div>
                <dt>{t.modal_min_qty}</dt>
                <dd>{product.quantidadeMinima}</dd>
              </div>
            )}
            <div>
              <dt>{t.modal_availability}</dt>
              <dd>{product.disponibilidade === "Sob consulta" ? t.product_consultation : t.product_available}</dd>
            </div>
          </dl>
          <div className="specBox">
            <strong>{t.modal_specs}</strong>
            <ul>
              {product.especificacoes.map((spec) => (
                <li key={spec}>{spec}</li>
              ))}
            </ul>
          </div>
          <button className="primaryButton" type="button" onClick={handleAddToQuote}>
            {t.modal_add}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ProductModal;
