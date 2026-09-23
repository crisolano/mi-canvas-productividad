import { useApp } from "../context/AppContext";
import { daysUntil, fromDateKey, todayKey } from "../lib/dateUtils";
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

export default function GoalProgress() {
  const { profile } = useApp();
  const targetKey = profile.targetDate;
  const startKey = profile.trackingStart || todayKey();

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
          <span>Meta: 29 de septiembre</span>
        </div>
        <span className={`goal-progress__pill ${finished ? "is-finished" : ""}`}>
          {finished ? "Periodo de seguimiento finalizado" : `${remaining} día${remaining === 1 ? "" : "s"} restante${remaining === 1 ? "" : "s"}`}
        </span>
      </div>

      <div className="goal-progress__track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso hacia la meta del 29 de septiembre">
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
