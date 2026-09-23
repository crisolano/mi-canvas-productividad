import { formatFullDate } from "../../lib/dateUtils";
import { capitalize } from "../../lib/textUtils";

export default function PublicHeader({ profile, stats }) {
  return (
    <section className="public-header card">
      <div>
        <h1 className="public-header__title">Canvas de Productividad Personal</h1>
        <p className="public-header__subtitle">Seguimiento del compromiso personal</p>
      </div>

      <div className="public-header__meta">
        {profile?.name && (
          <span>
            Participante: <strong>{profile.name}</strong>
          </span>
        )}
        {profile?.trackingStart && (
          <span>
            Fecha de inicio: <strong>{capitalize(formatFullDate(profile.trackingStart))}</strong>
          </span>
        )}
        {profile?.targetDate && (
          <span>
            Fecha objetivo: <strong>{capitalize(formatFullDate(profile.targetDate))}</strong>
          </span>
        )}
      </div>

      <div className="public-header__stats">
        <div className="public-header__stat">
          <span className="public-header__stat-value public-header__stat-value--main">
            {stats.percent}%
          </span>
          <span className="public-header__stat-label">Cumplimiento general</span>
        </div>
        <div className="public-header__stat">
          <span className="public-header__stat-value">{stats.registered}</span>
          <span className="public-header__stat-label">Días registrados</span>
        </div>
        <div className="public-header__stat">
          <span className="public-header__stat-value public-header__stat-value--success">
            {stats.completed}
          </span>
          <span className="public-header__stat-label">Días cumplidos</span>
        </div>
        <div className="public-header__stat">
          <span className="public-header__stat-value public-header__stat-value--warning">
            {stats.pending}
          </span>
          <span className="public-header__stat-label">Días pendientes</span>
        </div>
        <div className="public-header__stat">
          <span className="public-header__stat-value public-header__stat-value--danger">
            {stats.notCompleted}
          </span>
          <span className="public-header__stat-label">Días no cumplidos</span>
        </div>
        <div className="public-header__stat">
          <span className="public-header__stat-value">
            {stats.tasksDone}/{stats.tasksTotal}
          </span>
          <span className="public-header__stat-label">Tareas completadas</span>
        </div>
        <div className="public-header__stat">
          <span className="public-header__stat-value">{stats.evidences}</span>
          <span className="public-header__stat-label">Evidencias registradas</span>
        </div>
      </div>
    </section>
  );
}
