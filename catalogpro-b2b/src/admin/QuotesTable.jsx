const statusLabels = {
  NEW: "Nova",
  IN_REVIEW: "Em análise",
  ANSWERED: "Respondida",
  CLOSED: "Fechada"
};

const filterOptions = [
  { value: "ALL", label: "Todas" },
  { value: "NEW", label: "Novas" },
  { value: "IN_REVIEW", label: "Em análise" },
  { value: "ANSWERED", label: "Respondidas" },
  { value: "CLOSED", label: "Fechadas" }
];

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

function QuotesTable({
  quotes,
  totalQuotes,
  searchTerm,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  selectedQuoteId,
  onSelectQuote
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panelHeader">
        <div>
          <span className="admin-eyebrow">Solicitações</span>
          <h2>Cotações recebidas</h2>
        </div>
        <span className="admin-count">
          {quotes.length} de {totalQuotes} {totalQuotes === 1 ? "cotação" : "cotações"}
        </span>
      </div>

      <div className="admin-toolbar">
        <input
          className="admin-searchInput"
          type="search"
          placeholder="Buscar por empresa, contato ou CNPJ..."
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        <div className="admin-pills" role="group" aria-label="Filtrar por status">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`admin-pill ${statusFilter === option.value ? "is-active" : ""}`}
              onClick={() => onStatusFilterChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {quotes.length === 0 ? (
        <div className="admin-empty">
          <strong>Nenhuma cotação encontrada</strong>
          <p>
            {totalQuotes === 0
              ? "As solicitações enviadas pelo catálogo público aparecerão aqui."
              : "Tente limpar a busca ou trocar o filtro de status."}
          </p>
        </div>
      ) : (
        <div className="admin-tableWrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Contato</th>
                <th>Status</th>
                <th>Data</th>
                <th>Itens</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => (
                <tr className={quote.id === selectedQuoteId ? "is-selected" : ""} key={quote.id}>
                  <td data-label="Empresa">
                    <strong className="admin-rowCompany">{quote.company}</strong>
                    {quote.urgency === "URGENTE" && (
                      <span className="admin-urgentBadge">Urgente</span>
                    )}
                  </td>
                  <td data-label="Contato">{quote.name}</td>
                  <td data-label="Status">
                    <span className={`admin-status admin-status-${quote.status}`}>
                      {statusLabels[quote.status] ?? quote.status}
                    </span>
                  </td>
                  <td data-label="Data">{formatDate(quote.createdAt)}</td>
                  <td data-label="Itens">{quote.items?.length ?? 0}</td>
                  <td data-label="Ação">
                    <button className="admin-secondaryButton" type="button" onClick={() => onSelectQuote(quote)}>
                      Abrir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default QuotesTable;
