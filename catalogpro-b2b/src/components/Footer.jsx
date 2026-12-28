import { useTranslation } from "../i18n/I18nContext";
import brand from "../config/brand";
import NoveraLogo from "./NoveraLogo";

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="footerBrand">
        <NoveraLogo subtitle={t.footer_tagline} theme="dark" size={32} />
      </div>

      <nav className="footerLinks" aria-label="Links do rodapé">
        <a href="#catalogo">{t.nav_catalog}</a>
        <a href="#beneficios">{t.nav_benefits}</a>
        <a href="#como-funciona">{t.how_title}</a>
      </nav>

      <div className="footerMeta">
        <p className="footerCopy">{t.footer_copy(brand.name)}</p>
        <p className="footerDemo">Ambiente demonstrativo desenvolvido pela SOR ONE.</p>
      </div>
    </footer>
  );
}

export default Footer;
