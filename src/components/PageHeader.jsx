import { useApp } from "../context/AppContext";
import { formatFullDate } from "../lib/dateUtils";
import { capitalize } from "../lib/textUtils";
import "./PageHeader.css";

export default function PageHeader() {
  const { stats } = useApp();
  const today = new Date();

  return (
    <section className="page-header card">
      <div className="page-header__intro">
        <h1>Mi Canvas de Productividad Personal</h1>
        <p>Organiza, cumple y evidencia tus compromisos.</p>
        <span className="page-header__date">{capitalize(formatFullDate(today))}</span>
      </div>

      <div className="page-header__stats" role="group" aria-label="Resumen de cumplimiento">
        <div className="page-header__stat page-header__stat--main">
          <span className="page-header__stat-value">{stats.percent}%</span>
          <span className="page-header__stat-label">Progreso general</span>
        </div>
        <div className="page-header__divider" aria-hidden="true" />
        <div className="page-header__stat">
          <span className="page-header__stat-value page-header__stat-value--success">
            {stats.completed}
          </span>
          <span className="page-header__stat-label">Cumplidos</span>
        </div>
        <div className="page-header__stat">
          <span className="page-header__stat-value page-header__stat-value--warning">
            {stats.pending}
          </span>
          <span className="page-header__stat-label">Pendientes</span>
        </div>
        <div className="page-header__stat">
          <span className="page-header__stat-value page-header__stat-value--danger">
            {stats.notCompleted}
          </span>
          <span className="page-header__stat-label">No cumplidos</span>
        </div>
      </div>
    </section>
  );
}
