import { useState } from "react";
import { daysUntil, formatShortDate, fromDateKey, todayKey } from "../lib/dateUtils";
import { TargetIcon } from "./icons";
import "./GoalProgress.css";

function shortLabel(dateKey) {
  const d = fromDateKey(dateKey);
  const day = d.getDate();
  const month = d
    .toLocaleDateString("es-ES", { month: "short" })
    .replace(".", "")
    .toUpperCase();
  return `${day} ${month}`;
}

function longLabel(dateKey) {
  return formatShortDate(dateKey);
}

export default function GoalProgress({ profile, onChangeTargetDate }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const targetKey = profile.targetDate;
  const startKey = profile.trackingStart || todayKey();
  const editable = typeof onChangeTargetDate === "function";

  function startEditing() {
    setDraft(targetKey);
    setError("");
    setEditing(true);
  }

  async function save() {
    if (!draft) {
      setError("Selecciona una fecha.");
      return;
    }
    if (draft <= startKey) {
      setError("La fecha debe ser posterior al inicio del seguimiento.");
      return;
    }
    if (draft === targetKey) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onChangeTargetDate(draft);
      setEditing(false);
    } catch (err) {
      setError(err.message || "No se pudo guardar la fecha.");
    } finally {
      setSaving(false);
    }
  }

  const start = fromDateKey(startKey).getTime();
  const target = fromDateKey(targetKey).getTime();
  const now = fromDateKey(todayKey()).getTime();

  const remaining = daysUntil(targetKey);
  const finished = remaining < 0;

  let percent;
  if (target <= start) {
    percent = 100;
  } else {
    percent = Math.round(((now - start) / (target - start)) * 100);
  }
  percent = Math.min(100, Math.max(0, percent));

  return (
    <section className="goal-progress card">
      <div className="goal-progress__head">
        <div className="goal-progress__title">
          <TargetIcon className="icon" />
          <span>Meta: {longLabel(targetKey)}</span>
          {editable && !editing && (
            <button type="button" className="goal-progress__edit" onClick={startEditing}>
              Editar
            </button>
          )}
        </div>
        <span className={`goal-progress__pill ${finished ? "is-finished" : ""}`}>
          {finished ? "Periodo de seguimiento finalizado" : `${remaining} día${remaining === 1 ? "" : "s"} restante${remaining === 1 ? "" : "s"}`}
        </span>
      </div>

      {editing && (
        <div className="goal-progress__editor">
          <label className="goal-progress__field">
            <span>Nueva fecha de meta</span>
            <input
              type="date"
              value={draft}
              min={startKey}
              onChange={(e) => setDraft(e.target.value)}
              disabled={saving}
            />
          </label>
          <div className="goal-progress__editor-actions">
            <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? "Guardando…" : "Guardar"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)} disabled={saving}>
              Cancelar
            </button>
          </div>
          {error && <p className="goal-progress__error" role="alert">{error}</p>}
        </div>
      )}

      <div className="goal-progress__track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Progreso hacia la meta del ${longLabel(targetKey)}`}>
        <div className="goal-progress__fill" style={{ width: `${percent}%` }} />
      </div>

      <div className="goal-progress__labels">
        <span>{shortLabel(startKey)}</span>
        <span className="goal-progress__percent">{percent}%</span>
        <span>{shortLabel(targetKey)}</span>
      </div>
    </section>
  );
}
