import { formatTime12h } from "../lib/dateUtils";
import { ClockIcon, XIcon } from "./icons";
import "./ReminderPicker.css";

export default function ReminderPicker({ value, onChange }) {
  return (
    <div className="reminder-picker">
      <div className="reminder-picker__input">
        <ClockIcon className="icon-sm" />
        <input
          type="time"
          className="input"
          value={value || ""}
          onChange={(e) => onChange(e.target.value || null)}
          aria-label="Hora del recordatorio"
        />
        {value && (
          <button
            type="button"
            className="reminder-picker__clear"
            onClick={() => onChange(null)}
            aria-label="Quitar recordatorio"
          >
            <XIcon className="icon-sm" />
          </button>
        )}
      </div>
      {value && (
        <span className="reminder-picker__preview">
          Recordatorio a las <strong>{formatTime12h(value)}</strong>
        </span>
      )}
    </div>
  );
}
