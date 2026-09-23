import { useApp } from "../context/AppContext";
import "./ProgressPanel.css";

export default function ProgressPanel({ onOpenCanvas }) {
  const { stats } = useApp();

  return (
    <section className="progress-panel card">
      <h2 className="progress-panel__title">Mi progreso</h2>

      <div className="progress-panel__hero">
        <span className="progress-panel__hero-value">{stats.percent}%</span>
        <span className="progress-panel__hero-label">Cumplimiento</span>
      </div>

      <ul className="progress-panel__list">
        <li>
          <span>Días registrados</span>
          <strong>{stats.registered}</strong>
        </li>
        <li>
          <span>Días cumplidos</span>
          <strong className="is-success">{stats.completed}</strong>
        </li>
        <li>
          <span>Días no cumplidos</span>
          <strong className="is-danger">{stats.notCompleted}</strong>
        </li>
        <li>
          <span>Evidencias cargadas</span>
          <strong>{stats.evidences}</strong>
        </li>
        <li>
          <span>Tareas completadas</span>
          <strong>
            {stats.tasksDone}/{stats.tasksTotal}
          </strong>
        </li>
      </ul>

      <button type="button" className="btn btn-primary progress-panel__cta" onClick={onOpenCanvas}>
        Ver mi Canvas
      </button>
    </section>
  );
}
