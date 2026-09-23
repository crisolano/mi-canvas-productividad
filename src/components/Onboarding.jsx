import { useState } from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { TARGET_DATE, formatFullDate, todayKey } from "../lib/dateUtils";
import { capitalize } from "../lib/textUtils";
import { SparkleIcon } from "./icons";
import "./Onboarding.css";

export default function Onboarding({ onComplete }) {
  const { updateProfile } = useApp();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [commitment, setCommitment] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await updateProfile({
        name: name.trim(),
        commitment: commitment.trim(),
        targetDate: TARGET_DATE,
        trackingStart: todayKey(),
      });
      onComplete();
    } catch (err) {
      showToast(err.message || "No se pudo guardar tu perfil.", "error");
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
          Organiza tus compromisos, registra tus avances y evidencia diariamente tu progreso.
        </p>

        <form className="onboarding__form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="onboarding-name">Tu nombre (opcional)</label>
            <input
              id="onboarding-name"
              className="input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="¿Cómo quieres que te llamemos?"
              autoComplete="name"
            />
          </div>

          <div className="field">
            <label htmlFor="onboarding-commitment">Tu compromiso personal (opcional)</label>
            <textarea
              id="onboarding-commitment"
              className="textarea"
              value={commitment}
              onChange={(e) => setCommitment(e.target.value)}
              placeholder="Cumplir diariamente las actividades académicas programadas."
              rows={3}
            />
          </div>

          <div className="onboarding__target">
            <span className="hint">Fecha objetivo de seguimiento</span>
            <strong>{capitalize(formatFullDate(TARGET_DATE))}</strong>
          </div>

          <button type="submit" className="btn btn-primary onboarding__submit" disabled={busy}>
            {busy ? "Guardando…" : "Comenzar"}
          </button>
        </form>
      </div>
    </div>
  );
}
