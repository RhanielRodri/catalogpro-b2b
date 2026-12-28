import { useState } from "react";
import brand from "../config/brand";
import { buildWhatsAppMessage, buildWhatsAppUrl, isLiveWhatsAppEnabled } from "../utils/whatsapp";
import { useTranslation } from "../i18n/I18nContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialFormData = {
  nome: "",
  empresa: "",
  cnpj: "",
  telefone: "",
  email: "",
  deliveryMethod: "ENTREGA",
  deliveryAddress: "",
  urgency: "NORMAL",
  observacao: ""
};

function QuoteForm({
  quoteItems,
  onSubmitQuote,
  isSubmittingQuote,
  quoteSuccessMessage,
  quoteErrorMessage
}) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [confirmation, setConfirmation] = useState(null);
  const [offlineSimulation, setOfflineSimulation] = useState(null);
  const [copied, setCopied] = useState(false);

  const liveWhatsApp = isLiveWhatsAppEnabled();

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: "" }));
    }
  }

  function validate() {
    const nextErrors = {};

    ["nome", "empresa", "telefone", "email"].forEach((field) => {
      if (!formData[field].trim()) {
        nextErrors[field] = t.form_required;
      }
    });

    if (formData.email.trim() && !EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = t.form_email_invalid;
    }

    if (quoteItems.length === 0) {
      nextErrors.items = t.form_items_required;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setConfirmation(null);
    setOfflineSimulation(null);
    setCopied(false);

    if (!validate()) {
      return;
    }

    const itemsSnapshot = [...quoteItems];
    const formSnapshot = { ...formData };
    const result = await onSubmitQuote(formSnapshot);
    const summaryText = buildWhatsAppMessage(formSnapshot, itemsSnapshot, result?.quote?.id || null);

    if (result?.ok) {
      const quoteId = result.quote?.id || null;
      const whatsappUrl = buildWhatsAppUrl(formSnapshot, itemsSnapshot, quoteId);
      setConfirmation({ quoteId, whatsappUrl, summaryText, isOffline: false });
      setFormData(initialFormData);
      setErrors({});
    } else {
      setOfflineSimulation({
        summaryText,
        whatsappUrl: buildWhatsAppUrl(formSnapshot, itemsSnapshot, null)
      });
    }
  }

  async function handleCopySummary(text) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <form className="quoteForm" onSubmit={handleSubmit} noValidate>
      <div className="quoteFormHeading">
        <h3>{t.form_title}</h3>
        {brand.demoMode && <span className="demoModeBadge">Modo simulação</span>}
      </div>

      {confirmation && (
        <div className="quoteConfirmation" role="status">
          <div className="quoteConfirmationTop">
            <strong>
              {confirmation.quoteId
                ? `Cotação #${confirmation.quoteId} registrada!`
                : quoteSuccessMessage || t.quote_success}
            </strong>
            {brand.demoMode && <span className="demoModeBadge">Simulação WhatsApp</span>}
          </div>
          <p>
            {liveWhatsApp
              ? "Pedido salvo no painel comercial. Clique abaixo para enviar o resumo pronto no WhatsApp ou copiar."
              : "Pedido registrado no painel comercial. Confira abaixo a mensagem formatada que, na implantação real, abre pronta no WhatsApp da empresa."}
          </p>

          <div className="whatsappPreviewBox">
            <span className="whatsappPreviewLabel">Prévia da mensagem comercial (WhatsApp)</span>
            <pre className="whatsappPreviewText">{confirmation.summaryText}</pre>
          </div>

          <div className="quoteConfirmationActions">
            {confirmation.whatsappUrl && (
              <a
                className="primaryButton compact"
                href={confirmation.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir no WhatsApp
              </a>
            )}
            <button
              className={confirmation.whatsappUrl ? "secondaryButton compact" : "primaryButton compact"}
              type="button"
              onClick={() => handleCopySummary(confirmation.summaryText)}
            >
              {copied ? "Resumo copiado ✓" : "Copiar resumo do pedido"}
            </button>
            <a className="secondaryButton compact" href="/admin">
              Ver no painel admin →
            </a>
          </div>

          {brand.demoMode && (
            <small className="quoteDemoFootnote">{brand.institutional.demoNotice}</small>
          )}
        </div>
      )}

      {!confirmation && quoteSuccessMessage && <p className="formSuccess">{quoteSuccessMessage}</p>}

      {quoteErrorMessage && (
        <div className="formErrorBox" role="alert">
          <p className="formError">{quoteErrorMessage}</p>
          {offlineSimulation && (
            <div className="quoteSimulationFallback">
              <strong>Prévia gerada localmente (simulação):</strong>
              <pre className="whatsappPreviewText">{offlineSimulation.summaryText}</pre>
              <div className="quoteConfirmationActions">
                <button
                  className="secondaryButton compact"
                  type="button"
                  onClick={() => handleCopySummary(offlineSimulation.summaryText)}
                >
                  {copied ? "Resumo copiado ✓" : "Copiar resumo do pedido"}
                </button>
                {offlineSimulation.whatsappUrl && (
                  <a
                    className="primaryButton compact"
                    href={offlineSimulation.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Enviar pelo WhatsApp
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {errors.items && <p className="formError">{errors.items}</p>}

      <div className="quoteFormRow">
        <label>
          {t.form_name}
          <input name="nome" value={formData.nome} onChange={handleChange} placeholder={t.form_name_placeholder} />
          {errors.nome && <span className="fieldError">{errors.nome}</span>}
        </label>
        <label>
          {t.form_company}
          <input name="empresa" value={formData.empresa} onChange={handleChange} placeholder={t.form_company_placeholder} />
          {errors.empresa && <span className="fieldError">{errors.empresa}</span>}
        </label>
      </div>

      <div className="quoteFormRow">
        <label>
          CNPJ (opcional)
          <input name="cnpj" value={formData.cnpj} onChange={handleChange} placeholder="00.000.000/0001-00" />
        </label>
        <label>
          {t.form_phone}
          <input name="telefone" value={formData.telefone} onChange={handleChange} placeholder={t.form_phone_placeholder} />
          {errors.telefone && <span className="fieldError">{errors.telefone}</span>}
        </label>
      </div>

      <div className="quoteFormRow">
        <label>
          {t.form_email}
          <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder={t.form_email_placeholder} />
          {errors.email && <span className="fieldError">{errors.email}</span>}
        </label>
        <label>
          Urgência
          <select name="urgency" value={formData.urgency} onChange={handleChange}>
            <option value="NORMAL">Normal</option>
            <option value="URGENTE">Urgente (parada / reposição crítica)</option>
          </select>
        </label>
      </div>

      <div className="quoteFormRow">
        <label>
          Modalidade
          <select name="deliveryMethod" value={formData.deliveryMethod} onChange={handleChange}>
            <option value="ENTREGA">Entrega</option>
            <option value="RETIRADA">Retirada no local</option>
          </select>
        </label>
        {formData.deliveryMethod === "ENTREGA" && (
          <label>
            Cidade / destino
            <input
              name="deliveryAddress"
              value={formData.deliveryAddress}
              onChange={handleChange}
              placeholder="Ex.: Vila Velha - ES"
            />
          </label>
        )}
      </div>

      <label>
        {t.form_notes}
        <textarea name="observacao" rows="3" value={formData.observacao} onChange={handleChange} placeholder={t.form_notes_placeholder} />
      </label>

      <button className="primaryButton fullWidth" type="submit" disabled={isSubmittingQuote}>
        {isSubmittingQuote ? t.form_submitting : t.form_submit}
      </button>

      {brand.demoMode ? (
        <p className="quoteFormDemoHint">
          Simulação interativa: a cotação é gravada no painel demonstrativo sem disparar mensagens externas.
        </p>
      ) : (
        <p className="quoteFormDemoHint">
          Seus dados serão usados exclusivamente para elaborar e responder a esta solicitação de orçamento.
        </p>
      )}
    </form>
  );
}

export default QuoteForm;
