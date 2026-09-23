import { useState } from "react";
import * as api from "../lib/api";
import { SparkleIcon } from "./icons";
import "./Onboarding.css";

export default function Login() {
  const [mode, setMode] = useState("signin"); // 'signin' | 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (mode === "signin") {
        await api.signIn(email, password);
      } else {
        const data = await api.signUp(email, password);
        if (!data.session) {
          setNotice("Cuenta creada. Revisa tu correo para confirmar la cuenta y luego inicia sesión.");
          setMode("signin");
        }
      }
    } catch (err) {
      setError(translateError(err.message));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="onboarding">
      <div className="onboarding__card card">
        <div className="onboarding__badge">
          <SparkleIcon />
        </div>
        <h1 className="onboarding__title">Mi Canvas de Productividad Personal</h1>
        <p className="onboarding__text">
          {mode === "signin"
            ? "Inicia sesión para continuar tu seguimiento."
            : "Crea tu cuenta para comenzar a registrar tus avances."}
        </p>

        <form className="onboarding__form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              className="input"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              className="input"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="onboarding__error">{error}</p>}
          {notice && <p className="onboarding__notice">{notice}</p>}

          <button type="submit" className="btn btn-primary onboarding__submit" disabled={busy}>
            {busy ? "Un momento…" : mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
          </button>
        </form>

        <button
          type="button"
          className="btn btn-ghost onboarding__toggle"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError("");
            setNotice("");
          }}
        >
          {mode === "signin" ? "¿No tienes cuenta? Créala aquí" : "¿Ya tienes cuenta? Inicia sesión"}
        </button>
      </div>
    </div>
  );
}

function translateError(message) {
  if (/Invalid login credentials/i.test(message)) return "Correo o contraseña incorrectos.";
  if (/User already registered/i.test(message)) return "Ya existe una cuenta con ese correo.";
  if (/Password should be at least/i.test(message)) return "La contraseña debe tener al menos 6 caracteres.";
  return message;
}
