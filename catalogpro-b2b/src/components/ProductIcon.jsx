const ICONS = {
  "Fixação e Elementos de Máquinas": (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.5v3.2M12 18.3v3.2M3.9 5.4l2.3 2.3M17.8 17.8l2.3 2.3M2.5 12h3.2M18.3 12h3.2M3.9 18.6l2.3-2.3M17.8 6.2l2.3-2.3" />
    </>
  ),
  "Segurança do Trabalho": (
    <>
      <path d="M12 2.5l7.5 3v6c0 5-3.2 8.6-7.5 10-4.3-1.4-7.5-5-7.5-10v-6z" />
      <path d="M9 12.2l2.1 2.1 4-4.2" />
    </>
  ),
  "Lubrificantes e Fluidos Industriais": (
    <>
      <path d="M12 3s5.5 6.4 5.5 10.6A5.5 5.5 0 1 1 6.5 13.6C6.5 9.4 12 3 12 3z" />
      <path d="M9.3 14.6a2.7 2.7 0 0 0 2.7 2.7" />
    </>
  ),
  "Ferramentas Manuais e Elétricas": (
    <>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 4.9L3.5 17l3 3 5.8-5.8a4 4 0 0 0 4.9-5.4l-2.7 2.7-2.2-2.2 2.4-2z" />
    </>
  ),
  "Vedação, Mangueiras e Conexões": (
    <>
      <path d="M4 8V6a2 2 0 0 1 2-2h2" />
      <path d="M4 8v3a5 5 0 0 0 5 5h6a5 5 0 0 1 5 5v1" />
      <circle cx="4" cy="8" r="1.6" />
      <circle cx="20" cy="22" r="1.6" />
    </>
  ),
  "Elétrica e Automação Industrial": (
    <path d="M12.5 2.5L4 14h6.2l-1.2 7.5L20 10h-6.2z" />
  ),
};

const DEFAULT_ICON = (
  <>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
  </>
);

function ProductIcon({ category, size = 38 }) {
  return (
    <svg
      className="productImageIcon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[category] || DEFAULT_ICON}
    </svg>
  );
}

export default ProductIcon;
