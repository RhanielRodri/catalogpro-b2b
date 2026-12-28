import { useTranslation } from "../i18n/I18nContext";
import brand from "../config/brand";
import NoveraLogo from "./NoveraLogo";

function Footer({ onOpenQuote }) {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="footerTop">
        <div className="footerBrandColumn">
          <NoveraLogo subtitle={t.footer_tagline} theme="dark" size={34} />
          <p className="footerSummary">{brand.institutional.summary}</p>
          <p className="footerHours">
            {brand.institutional.serviceHours} · {brand.institutional.coverage}
          </p>
        </div>

        <nav className="footerNavColumn" aria-label="Navegação do rodapé">
          <strong>Navegação</strong>
          <a href="#catalogo">{t.nav_catalog}</a>
          <a href="#como-funciona">{t.nav_benefits}</a>
          <a href="#condicoes">{t.nav_conditions}</a>
          <button type="button" className="footerTextButton" onClick={onOpenQuote}>
            Abrir lista de cotação
          </button>
        </nav>

        <div className="footerDemoColumn">
          <strong>Ambiente demonstrativo</strong>
          <p>Teste o catálogo público e acompanhe as solicitações em tempo real no painel comercial.</p>
          <a className="footerAdminLink" href="/admin">
            Acessar painel comercial (/admin) →
          </a>
        </div>
      </div>

      <div className="footerBottom">
        <p className="footerCopy">{t.footer_copy(brand.name)}</p>
        <p className="footerDemo">Demonstração interativa desenvolvida pela SOR ONE.</p>
      </div>
    </footer>
  );
}

export default Footer;
