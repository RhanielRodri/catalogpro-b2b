import { useTranslation } from "../i18n/I18nContext";
import ProductIcon from "./ProductIcon";

function ProductCard({ product, onViewDetails, onAddToQuote }) {
  const { t } = useTranslation();
  const isUnderConsultation = product.disponibilidade === "Sob consulta";

  return (
    <article className="productCard">
      <div className="productImage" aria-hidden="true">
        <ProductIcon category={product.categoria} size={38} />
      </div>
      <div className="productContent">
        <div className="cardMeta">
          <span>{product.categoria}</span>
          <span className={isUnderConsultation ? "metaConsulta" : "metaDisp"}>
            {isUnderConsultation ? t.product_consultation : t.product_available}
          </span>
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
            <div>
              <dt>{t.modal_min_qty}</dt>
              <dd>{product.quantidadeMinima}</dd>
            </div>
          )}
          <div>
            <dt>{t.product_sku}</dt>
            <dd className="skuValue">{product.sku}</dd>
          </div>
        </dl>
      </div>
      <div className="cardActions">
        <button className="secondaryButton compact" type="button" onClick={() => onViewDetails(product)}>
          {t.product_details}
        </button>
        <button className="primaryButton compact" type="button" onClick={() => onAddToQuote(product)}>
          {t.product_add_quote}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
