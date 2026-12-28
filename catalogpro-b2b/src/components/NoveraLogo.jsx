function NoveraMark({ size = 36, theme = "light" }) {
  const outerFill = theme === "dark" ? "#1e293b" : "#0f172a";
  const hexStroke = theme === "dark" ? "#3b82f6" : "#2563eb";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      <polygon
        points="24,2.5 42.6,13.25 42.6,34.75 24,45.5 5.4,34.75 5.4,13.25"
        fill={outerFill}
        stroke={hexStroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <polygon
        points="24,7.5 38.2,15.75 38.2,32.25 24,40.5 9.8,32.25 9.8,15.75"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.1"
        strokeWidth="1"
      />
      <rect x="14.5" y="15" width="4.4" height="18" rx="1.2" fill="#ffffff" />
      <rect x="29.1" y="15" width="4.4" height="18" rx="1.2" fill="#ffffff" />
      <path
        d="M17.2 16.5L30.8 31.5"
        stroke="#22c55e"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NoveraLogo({ subtitle = "Suprimentos Industriais", theme = "light", size = 36 }) {
  const titleColor = theme === "dark" ? "#f8fafc" : "#0f172a";
  const accentColor = theme === "dark" ? "#4ade80" : "#2563eb";
  const subtitleColor = theme === "dark" ? "rgba(248, 250, 252, 0.56)" : "#64748b";

  return (
    <span className="noveraLogo">
      <NoveraMark size={size} theme={theme} />
      <span className="noveraLogoText">
        <strong style={{ color: titleColor }}>
          NOV<span style={{ color: accentColor }}>ERA</span>
        </strong>
        <small style={{ color: subtitleColor }}>{subtitle}</small>
      </span>
    </span>
  );
}

export { NoveraMark };
export default NoveraLogo;
