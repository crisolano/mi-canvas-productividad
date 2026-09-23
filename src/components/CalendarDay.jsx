import { getDayStatus } from "../lib/stats";
import { CheckIcon, ClipIcon, ClockIcon, FocusIcon, XIcon } from "./icons";

const STATUS_META = {
  completed: { label: "Cumplido", symbol: CheckIcon, className: "is-completed" },
  "not-completed": { label: "No cumplido", symbol: XIcon, className: "is-not-completed" },
  pending: { label: "Pendiente", symbol: null, className: "is-pending" },
  empty: { label: "Sin registro", symbol: null, className: "is-empty" },
};

export default function CalendarDay({ date, record, isCurrentMonth, isToday, onSelect }) {
  const status = getDayStatus(record);
  const meta = STATUS_META[status];
  const Symbol = meta.symbol;
  const evidenceCount = record?.evidenceIds?.length || 0;
  const hasTasks = (record?.tasks?.length || 0) > 0;
  const hasReminder = Boolean(record?.reminderTime);
  const hasFocus = Boolean(record?.focus?.start);

  return (
    <button
      type="button"
      className={`cal-day ${isCurrentMonth ? "" : "cal-day--muted"} ${isToday ? "cal-day--today" : ""}`}
      onClick={() => onSelect(date)}
      aria-label={`${date.getDate()} — ${meta.label}${isToday ? ", hoy" : ""}`}
    >
      <div className="cal-day__top">
        <span className="cal-day__number">{date.getDate()}</span>
        {status !== "empty" && (
          <span className={`cal-day__status ${meta.className}`} title={meta.label}>
            {status === "pending" ? (
              <span className="cal-day__status-dot" aria-hidden="true">!</span>
            ) : (
              <Symbol aria-hidden="true" />
            )}
          </span>
        )}
      </div>

      {(evidenceCount > 0 || hasTasks || hasReminder || hasFocus) && (
        <div className="cal-day__badges">
          {evidenceCount > 0 && (
            <span className="cal-day__badge" title={`${evidenceCount} evidencia(s)`}>
              <ClipIcon className="icon-sm" />
              {evidenceCount}
            </span>
          )}
          {hasReminder && (
            <span className="cal-day__badge cal-day__badge--icon" title="Tiene recordatorio">
              <ClockIcon className="icon-sm" />
            </span>
          )}
          {hasFocus && (
            <span className="cal-day__badge cal-day__badge--icon" title="Tiene espacio de concentración">
              <FocusIcon className="icon-sm" />
            </span>
          )}
        </div>
      )}
    </button>
  );
}
