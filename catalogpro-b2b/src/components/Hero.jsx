import { useMemo } from "react";
import { useTranslation } from "../i18n/I18nContext";
import ProductVisual from "./ProductVisual";
import { getShortCategoryName } from "../utils/productMedia";

const FEATURED_SKUS = ["NV-FIX-001", "NV-EPI-005", "NV-LUB-009"];

function Hero({ catalogProducts = [], categoriesCount = 6, quoteItems = [], onAddToQuote, onOpenQuote }) {
  const { t } = useTranslation();

  const featuredProducts = useMemo(() => {
    const picked = FEATURED_SKUS
      .map((sku) => catalogProducts.find((item) => item.sku === sku))
      .filter(Boolean);
    return picked.length > 0 ? picked : catalogProducts.slice(0, 3);
  }, [catalogProducts]);

  const quoteQuantityById = useMemo(() => {
    const map = new Map();
    quoteItems.forEach((item) => map.set(item.id, item.quantity));
    return map;
  }, [quoteItems]);

  const totalUnits = useMemo(
    () => quoteItems.reduce((sum, item) => sum + item.quantity, 0),
    [quoteItems]
  );

  return (
    <section className="hero" id="topo">
      <div className="heroContent">
        <span className="eyebrow">{t.hero_eyebrow}</span>
        <h1>{t.hero_title}</h1>
        <p>{t.hero_desc}</p>
        <div className="heroStats">
          <span><strong>{catalogProducts.length}</strong> {t.hero_stat_products}</span>
          <span className="heroStatDivider" />
          <span><strong>{categoriesCount}</strong> {t.hero_stat_categories}</span>
          <span className="heroStatDivider" />
          <span><strong>0</strong> {t.hero_stat_prices}</span>
        </div>
        <div className="heroActions">
          <a className="primaryButton" href="#catalogo">{t.hero_btn_catalog}</a>
          <button className="secondaryButton" type="button" onClick={onOpenQuote}>
            {t.hero_btn_quote}
          </button>
        </div>
      </div>

      <div className="heroPreview" aria-label="Seleção rápida de itens em destaque">
        <div className="heroPreviewHeader">
          <span className="heroPreviewTitle">{t.hero_preview_title}</span>
          <span className="heroPreviewBadge">{catalogProducts.length} produtos</span>
        </div>

        <div className="heroPreviewItems">
          {featuredProducts.map((item) => {
            const qty = quoteQuantityById.get(item.id) || 0;
            const isSelected = qty > 0;
            return (
              <button
                key={item.id}
                type="button"
                className={`heroPreviewItem ${isSelected ? "heroPreviewItem--active" : ""}`}
                onClick={() => onAddToQuote(item, 1)}
                aria-label={`Adicionar ${item.nome} à cotação`}
              >
                <span className="heroPreviewThumb">
                  <ProductVisual product={item} variant="thumb" />
                </span>
                <div className="heroPreviewMeta">
                  <strong>{item.nome}</strong>
                  <small>{getShortCategoryName(item.categoria)} · {item.sku}</small>
                </div>
                <span className={`heroPreviewAdd ${isSelected ? "heroPreviewAdd--added" : ""}`} aria-hidden="true">
                  {isSelected ? qty : "+"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="heroPreviewFooter">
          <div className="heroPreviewQuote">
            <span>{t.hero_preview_open}</span>
            <strong>{totalUnits > 0 ? t.hero_preview_selected(totalUnits) : t.hero_preview_empty}</strong>
          </div>
          <button className="heroPreviewCta" type="button" onClick={onOpenQuote}>
            {t.hero_preview_send}
          </button>
        </div>
      </div>
    </section>
  );
}

export default Hero;
