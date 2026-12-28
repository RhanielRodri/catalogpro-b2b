function CommercialConditions({ onOpenQuote }) {
  const conditions = [
    {
      title: "Faturamento PJ (CNPJ)",
      description: "Proposta formal com CNPJ, boleto faturado após análise cadastral ou pagamento via PIX corporativo.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9h10M7 13h6M7 17h4" />
        </svg>
      ),
    },
    {
      title: "Triagem técnica por SKU",
      description: "Pedido estruturado com embalagem padrão, quantidade mínima e urgência para eliminar vai e vem no atendimento.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
    },
    {
      title: "Entrega ou retirada",
      description: "Envio por transportadora para operações industriais ou retirada programada diretamente no balcão logístico.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 3h15v13H1z" />
          <path d="M16 8h4l3 3v5h-7V8z" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      ),
    },
    {
      title: "Reposição recorrente MRO",
      description: "Histórico centralizado no painel comercial para agilizar recompras periódicas e demandas de parada crítica.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
      ),
    },
  ];

  return (
    <section className="conditionsSection" id="condicoes">
      <div className="conditionsHeader">
        <div>
          <span className="eyebrow eyebrow--light">Operação comercial B2B</span>
          <h2>Condições preparadas para compras corporativas</h2>
          <p>
            Fluxo pensado para compradores, equipes de manutenção e almoxarifados que precisam cotar vários SKUs sem perder tempo.
          </p>
        </div>
        <div className="conditionsHeaderActions">
          <button className="primaryButton" type="button" onClick={onOpenQuote}>
            Abrir lista de cotação
          </button>
          <a className="secondaryButton" href="/admin">
            Ver painel comercial (demo)
          </a>
        </div>
      </div>

      <div className="conditionsGrid">
        {conditions.map((item) => (
          <article className="conditionCard" key={item.title}>
            <span className="conditionIcon" aria-hidden="true">
              {item.icon}
            </span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CommercialConditions;
