import { useEffect, useState } from "react";
import { useTranslation } from "../i18n/I18nContext";
import ProductVisual from "./ProductVisual";

function ProductModal({ product, selectedQuantity = 0, onClose, onAddToQuote }) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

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
    onAddToQuote(product, quantity);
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

        <div className="modalImage">
          <ProductVisual product={product} variant="modal" />
        </div>

        <div className="modalContent">
          <div className="modalTagsRow">
            <span className="tag tag--light">{product.categoria}</span>
            {selectedQuantity > 0 && (
              <span className="modalSelectedTag">Já na cotação: {selectedQuantity} un.</span>
            )}
          </div>
          <h2 id="product-modal-title">{product.nome}</h2>
          <p>{product.descricaoCompleta}</p>
          <dl className="modalFacts">
            <div>
              <dt>{t.modal_brand}</dt>
              <dd>{product.marca}</dd>
            </div>
            <div>
              <dt>{t.modal_sku}</dt>
              <dd className="skuValue">{product.sku}</dd>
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

          {product.especificacoes?.length > 0 && (
            <div className="specBox">
              <strong>{t.modal_specs}</strong>
              <ul>
                {product.especificacoes.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="modalActionBar">
            <div className="quantityControls quantityControls--modal">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                aria-label="Diminuir quantidade"
              >
                −
              </button>
              <input
                className="quantityInput"
                type="number"
                min="1"
                max="9999"
                inputMode="numeric"
                aria-label="Quantidade para adicionar"
                value={quantity}
                onChange={(event) => {
                  const parsed = parseInt(event.target.value, 10);
                  if (!Number.isNaN(parsed)) {
                    setQuantity(Math.max(1, Math.min(9999, parsed)));
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.min(9999, current + 1))}
                aria-label="Aumentar quantidade"
              >
                +
              </button>
            </div>
            <button className="primaryButton modalAddButton" type="button" onClick={handleAddToQuote}>
              {t.modal_add} ({quantity}×)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProductModal;
