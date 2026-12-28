import { useState } from "react";
import { loginAdmin } from "../services/api";
import brand from "../config/brand";
import NoveraLogo from "../components/NoveraLogo";

function AdminLogin({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await loginAdmin(password);
      onLogin();
    } catch (err) {
      setError(err.message || "Senha incorreta. Verifique e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <NoveraLogo subtitle="Painel comercial" theme="dark" size={40} />
        </div>

        <p className="admin-login-desc">
          Acesso demonstrativo para acompanhar cotações e gerenciar o catálogo B2B.
        </p>

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label>
            Senha de acesso
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Digite a senha"
              autoComplete="current-password"
              autoFocus
              required
            />
          </label>

          {error && (
            <p className="admin-login-error" role="alert">{error}</p>
          )}

          <button
            className="admin-primaryButton"
            type="submit"
            disabled={isLoading || !password}
          >
            {isLoading ? "Entrando..." : "Entrar no painel"}
          </button>
        </form>

        {brand.demoMode && (
          <p className="admin-login-hint">
            Senha demo: <code>catalogpro-demo</code>
          </p>
        )}
        <a className="admin-login-back" href="/">
          ← Voltar para o catálogo público
        </a>
      </div>
    </div>
  );
}

export default AdminLogin;
