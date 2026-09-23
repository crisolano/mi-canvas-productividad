import { computeDurationLabel } from "../lib/dateUtils";
import "./FocusSession.css";

export default function FocusSession({ value, onChange }) {
  const focus = value || { start: "", end: "", objective: "" };
  const duration = computeDurationLabel(focus.start, focus.end);

  function update(partial) {
    onChange({ ...focus, ...partial });
  }

  return (
    <div className="focus-session">
      <div className="focus-session__times">
        <div className="field">
          <label htmlFor="focus-start">Hora de inicio</label>
          <input
            id="focus-start"
            type="time"
            className="input"
            value={focus.start}
            onChange={(e) => update({ start: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="focus-end">Hora de finalización</label>
          <input
            id="focus-end"
            type="time"
            className="input"
            value={focus.end}
            onChange={(e) => update({ end: e.target.value })}
          />
        </div>
      </div>

      {duration && (
        <div className="focus-session__duration">
          Duración: <strong>{duration}</strong>
        </div>
      )}

      <div className="field">
        <label htmlFor="focus-objective">Objetivo de concentración</label>
        <textarea
          id="focus-objective"
          className="textarea"
          rows={2}
          placeholder="Trabajar únicamente en la actividad académica sin utilizar redes sociales."
          value={focus.objective}
          onChange={(e) => update({ objective: e.target.value })}
        />
      </div>
    </div>
  );
}
