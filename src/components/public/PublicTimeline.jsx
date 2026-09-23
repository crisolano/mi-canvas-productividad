import { useMemo } from "react";
import { fromDateKey } from "../../lib/dateUtils";
import { getDayStatus, getTaskProgress, isDayEmpty } from "../../lib/stats";
import { CheckIcon, ClipIcon, XIcon } from "../icons";

function shortLabel(dateKey) {
  const d = fromDateKey(dateKey);
  const month = d.toLocaleDateString("es-ES", { month: "short" }).replace(".", "").toUpperCase();
  return `${d.getDate()} ${month}`;
}

function describe(record) {
  const status = getDayStatus(record);
  const progress = getTaskProgress(record);
  const evidenceCount = record.evidenceIds?.length || 0;

  if (status === "completed") return { text: "Compromiso cumplido", icon: "completed" };
  if (status === "not-completed") return { text: "Compromiso no cumplido", icon: "not-completed" };
  if (progress.total > 0) {
    return {
      text: `${progress.done} de ${progress.total} tareas completadas`,
      icon: "pending",
    };
  }
  if (evidenceCount > 0) {
    return { text: `${evidenceCount} evidencia(s) registrada(s)`, icon: "evidence" };
  }
  return { text: "Registro pendiente", icon: "pending" };
}

export default function PublicTimeline({ days }) {
  const recent = useMemo(() => {
    return Object.values(days)
      .filter((r) => !isDayEmpty(r))
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 5);
  }, [days]);

  if (recent.length === 0) return null;

  return (
    <section className="public-section card">
      <h2 className="public-section__title">Avances recientes</h2>
      <div className="public-timeline">
        {recent.map((record) => {
          const { text, icon } = describe(record);
          return (
            <div className="public-timeline__item" key={record.date}>
              <span className={`public-timeline__icon public-timeline__icon--${icon}`}>
                {icon === "completed" && <CheckIcon className="icon-sm" />}
                {icon === "not-completed" && <XIcon className="icon-sm" />}
                {icon === "evidence" && <ClipIcon className="icon-sm" />}
                {icon === "pending" && "!"}
              </span>
              <span>
                <span className="public-timeline__date">{shortLabel(record.date)}</span> — {text}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
