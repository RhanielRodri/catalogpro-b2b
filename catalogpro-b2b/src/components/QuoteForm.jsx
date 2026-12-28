import { useState } from "react";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "../utils/whatsapp";
import { useTranslation } from "../i18n/I18nContext";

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
  const [fallbackWhatsAppUrl, setFallbackWhatsAppUrl] = useState("");
  const [copied, setCopied] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    const nextErrors = {};

    ["nome", "empresa", "telefone", "email"].forEach((field) => {
      if (!formData[field].trim()) {
        nextErrors[field] = t.form_required;
      }
    });

    if (quoteItems.length === 0) {
      nextErrors.items = t.form_items_required;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setConfirmation(null);
    setFallbackWhatsAppUrl("");
    setCopied(false);

    if (!validate()) {
      return;
    }

    const itemsSnapshot = [...quoteItems];
    const formSnapshot = { ...formData };
    const result = await onSubmitQuote(formSnapshot);

    if (result?.ok) {
      const quoteId = result.quote?.id || null;
      const whatsappUrl = buildWhatsAppUrl(formSnapshot, itemsSnapshot, quoteId);
      const summaryText = buildWhatsAppMessage(formSnapshot, itemsSnapshot, quoteId);
      setConfirmation({ quoteId, whatsappUrl, summaryText });
      setFormData(initialFormData);
      setErrors({});
    } else {
      setFallbackWhatsAppUrl(buildWhatsAppUrl(formSnapshot, itemsSnapshot, null));
    }
  }

  async function handleCopySummary() {
    if (!confirmation?.summaryText) return;
    try {
      await navigator.clipboard.writeText(confirmation.summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <form className="quoteForm" onSubmit={handleSubmit} noValidate>
      <h3>{t.form_title}</h3>

      {confirmation && (
        <div className="quoteConfirmation" role="status">
          <strong>
            {confirmation.quoteId
              ? `Cotação #${confirmation.quoteId} registrada!`
              : quoteSuccessMessage || t.quote_success}
          </strong>
          <p>Clique abaixo para enviar o resumo direto ao comercial no WhatsApp ou copiar o pedido.</p>
          <div className="quoteConfirmationActions">
            <a
              className="primaryButton compact"
              href={confirmation.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir no WhatsApp
            </a>
            <button
              className="secondaryButton compact"
              type="button"
              onClick={handleCopySummary}
            >
              {copied ? "Resumo copiado" : "Copiar resumo"}
            </button>
          </div>
        </div>
      )}

      {!confirmation && quoteSuccessMessage && <p className="formSuccess">{quoteSuccessMessage}</p>}

      {quoteErrorMessage && (
        <div className="formErrorBox" role="alert">
          <p className="formError">{quoteErrorMessage}</p>
          {fallbackWhatsAppUrl && (
            <a
              className="secondaryButton compact"
              href={fallbackWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enviar direto pelo WhatsApp mesmo assim
            </a>
          )}
        </div>
      )}

      {errors.items && <p className="formError">{errors.items}</p>}

      <div className="quoteFormRow">
        <label>
          {t.form_name}
          <input name="nome" value={formData.nome} onChange={handleChange} placeholder={t.form_name_placeholder} />
          {errors.nome && <span>{errors.nome}</span>}
        </label>
        <label>
          {t.form_company}
          <input name="empresa" value={formData.empresa} onChange={handleChange} placeholder={t.form_company_placeholder} />
          {errors.empresa && <span>{errors.empresa}</span>}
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
          {errors.telefone && <span>{errors.telefone}</span>}
        </label>
      </div>

      <div className="quoteFormRow">
        <label>
          {t.form_email}
          <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder={t.form_email_placeholder} />
          {errors.email && <span>{errors.email}</span>}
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
        {isSubmittingQuote ? t.form_submitting : "Registrar cotação"}
      </button>
    </form>
  );
}

export default QuoteForm;
