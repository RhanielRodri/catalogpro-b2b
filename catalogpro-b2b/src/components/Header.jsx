import { useTranslation } from "../i18n/I18nContext";
import brand from "../config/brand";
import NoveraLogo from "./NoveraLogo";

function Header({ quoteCount, onOpenQuote }) {
  const { t } = useTranslation();

  return (
    <header className="header">
      <a className="brand" href="#topo" aria-label={`${brand.name} — página inicial`}>
        <NoveraLogo subtitle="Suprimentos Industriais" theme="light" size={36} />
      </a>

      <nav className="nav" aria-label="Navegação principal">
        <a href="#catalogo">{t.nav_catalog}</a>
        <a href="#como-funciona">{t.nav_benefits}</a>
        <a href="#condicoes">{t.nav_conditions}</a>
        <button
          className={`quoteButton ${quoteCount > 0 ? "quoteButton--hasItems" : ""}`}
          type="button"
          onClick={onOpenQuote}
          aria-label={`${t.nav_quote} ${quoteCount}`}
        >
          {t.nav_quote}
          <span aria-hidden="true">{quoteCount}</span>
        </button>
      </nav>
    </header>
  );
}

export default Header;
