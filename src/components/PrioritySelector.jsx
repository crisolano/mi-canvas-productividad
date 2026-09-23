import { FlagIcon } from "./icons";
import "./PrioritySelector.css";

const OPTIONS = [
  { value: "alta", label: "Alta" },
  { value: "media", label: "Media" },
  { value: "baja", label: "Baja" },
];

export default function PrioritySelector({ value, onChange }) {
  return (
    <div className="priority-selector" role="radiogroup" aria-label="Prioridad del día">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          className={`priority-chip priority-chip--${opt.value} ${
            value === opt.value ? "is-selected" : ""
          }`}
          onClick={() => onChange(value === opt.value ? null : opt.value)}
        >
          <FlagIcon className="icon-sm" />
          {opt.label}
        </button>
      ))}
    </div>
  );
}
