import { useTranslation } from "../i18n/I18nContext";
import ProductVisual from "./ProductVisual";
import { getShortCategoryName } from "../utils/productMedia";

function ProductCard({ product, selectedQuantity = 0, onViewDetails, onAddToQuote }) {
  const { t } = useTranslation();
  const isUnderConsultation = product.disponibilidade === "Sob consulta";
  const isSelected = selectedQuantity > 0;

  return (
    <article className={`productCard ${isSelected ? "productCard--selected" : ""}`}>
      <button
        className="productMediaButton"
        type="button"
        onClick={() => onViewDetails(product)}
        aria-label={`Ver ficha técnica de ${product.nome}`}
      >
        <div className="productImage">
          <ProductVisual product={product} variant="card" />
          <span className={`mediaAvailability ${isUnderConsultation ? "metaConsulta" : "metaDisp"}`}>
            {isUnderConsultation ? t.product_consultation : t.product_available}
          </span>
          {isSelected && (
            <span className="mediaSelectedBadge">
              Na cotação · {selectedQuantity}×
            </span>
          )}
        </div>
      </button>

      <div className="productContent">
        <div className="cardMeta">
          <span className="cardCategoryPill">{getShortCategoryName(product.categoria)}</span>
          <span className="skuValue">{product.sku}</span>
        </div>
        <h3>{product.nome}</h3>
        <p>{product.descricaoCurta}</p>
        <dl className="productFacts">
          <div>
            <dt>{t.product_brand}</dt>
            <dd className="marcaValue">{product.marca}</dd>
          </div>
          <div>
            <dt>{t.product_unit}</dt>
            <dd>{product.embalagem || product.unidade}</dd>
          </div>
          {product.quantidadeMinima && (
            <div className="productFactFull">
              <dt>{t.modal_min_qty}</dt>
              <dd>{product.quantidadeMinima}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="cardActions">
        <button className="secondaryButton compact" type="button" onClick={() => onViewDetails(product)}>
          {t.product_details}
        </button>
        <button
          className={`primaryButton compact ${isSelected ? "primaryButton--selected" : ""}`}
          type="button"
          onClick={() => onAddToQuote(product, 1)}
        >
          {isSelected ? t.product_add_more : t.product_add_quote}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
