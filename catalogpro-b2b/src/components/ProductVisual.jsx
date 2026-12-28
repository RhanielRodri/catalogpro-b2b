import { useEffect, useState } from "react";
import ProductIcon from "./ProductIcon";
import { getShortCategoryName, resolveProductImage } from "../utils/productMedia";

function ProductVisual({ product, variant = "card" }) {
  const imageSrc = resolveProductImage(product);
  const [failedSrc, setFailedSrc] = useState(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [imageSrc]);

  const showPhoto = Boolean(imageSrc) && failedSrc !== imageSrc;
  const name = product?.nome || product?.name || "Produto industrial";
  const category = product?.categoria || product?.category?.name || "";
  const brandName = product?.marca || product?.brand?.name || "";
  const sku = product?.sku || "";

  if (showPhoto) {
    return (
      <img
        className={`productPhoto productPhoto--${variant}`}
        src={imageSrc}
        alt={name}
        loading={variant === "thumb" ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailedSrc(imageSrc)}
      />
    );
  }

  if (variant === "thumb") {
    return (
      <span className="productThumbFallback" aria-hidden="true">
        <ProductIcon category={category} size={20} />
      </span>
    );
  }

  return (
    <div className={`productTechPlate productTechPlate--${variant}`} aria-hidden="true">
      <div className="productTechPlateHeader">
        <span className="productTechBadge">{getShortCategoryName(category)}</span>
        {sku && <span className="productTechSku">{sku}</span>}
      </div>
      <div className="productTechMark">
        <ProductIcon category={category} size={variant === "modal" ? 50 : 38} />
      </div>
      <div className="productTechPlateFooter">
        <span>{brandName || "Linha Industrial"}</span>
        <span>Ficha técnica</span>
      </div>
    </div>
  );
}

export default ProductVisual;
