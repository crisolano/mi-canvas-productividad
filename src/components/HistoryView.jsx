import { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { formatFullDate } from "../lib/dateUtils";
import { getDayStatus, getTaskProgress, isDayEmpty } from "../lib/stats";
import { capitalize } from "../lib/textUtils";
import { CheckIcon, ClipIcon, XIcon } from "./icons";
import "./HistoryView.css";

const STATUS_META = {
  completed: { label: "Cumplido", className: "is-completed" },
  "not-completed": { label: "No cumplido", className: "is-not-completed" },
  pending: { label: "Pendiente", className: "is-pending" },
};

export default function HistoryView({ onSelectDay }) {
  const { days } = useApp();

  const entries = useMemo(() => {
    return Object.values(days)
      .filter((record) => !isDayEmpty(record))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [days]);

  if (entries.length === 0) {
    return (
      <section className="history-view">
        <h1 className="history-view__title">Historial</h1>
        <div className="history-empty card">
          <p>Todavía no tienes registros. Comienza en el calendario seleccionando un día.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="history-view">
      <h1 className="history-view__title">Historial</h1>
      <ul className="history-list">
        {entries.map((record) => {
          const status = getDayStatus(record);
          const meta = STATUS_META[status];
          const progress = getTaskProgress(record);
          const evidenceCount = record.evidenceIds?.length || 0;

          return (
            <li key={record.date}>
              <button
                type="button"
                className="history-item card"
                onClick={() => onSelectDay(record.date)}
              >
                <div className="history-item__date">
                  <span className="history-item__day">{capitalize(formatFullDate(record.date))}</span>
                  {record.commitment && (
                    <span className="history-item__commitment">{record.commitment}</span>
                  )}
                </div>

                <div className="history-item__meta">
                  <span className={`history-item__status ${meta?.className || "is-neutral"}`}>
                    {status === "completed" && <CheckIcon className="icon-sm" />}
                    {status === "not-completed" && <XIcon className="icon-sm" />}
                    {meta?.label || "Pendiente"}
                  </span>
                  {progress.total > 0 && (
                    <span className="history-item__tasks">
                      {progress.done}/{progress.total} tareas
                    </span>
                  )}
                  {evidenceCount > 0 && (
                    <span className="history-item__evidence">
                      <ClipIcon className="icon-sm" /> {evidenceCount}
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
