import { useState } from "react";
import Modal from "../Modal";
import ImageViewer from "../ImageViewer";
import { formatFullDate, formatTime12h, computeDurationLabel } from "../../lib/dateUtils";
import { capitalize } from "../../lib/textUtils";
import { getDayStatus, getTaskProgress } from "../../lib/stats";
import { CheckIcon, ClockIcon, FocusIcon, XIcon } from "../icons";
import "../DayModal.css";
import "./PublicView.css";

const STATUS_LABEL = {
  completed: "Cumplido",
  "not-completed": "No cumplido",
  pending: "Pendiente",
  empty: "Sin registro",
};

export default function PublicDayModal({ dateKey, record, evidencesById, onClose }) {
  const [viewer, setViewer] = useState(null);
  const status = getDayStatus(record);
  const progress = getTaskProgress(record);
  const evidenceItems = (record?.evidenceIds || [])
    .map((id) => evidencesById[id])
    .filter(Boolean);

  return (
    <>
      <Modal
        title="Registro del día"
        subtitle={capitalize(formatFullDate(dateKey))}
        onClose={onClose}
        size="lg"
      >
        <div className="day-modal public-readonly">
          <span className={`public-status-badge public-status-badge--${status}`}>
            {status === "completed" && <CheckIcon className="icon-sm" />}
            {status === "not-completed" && <XIcon className="icon-sm" />}
            {STATUS_LABEL[status]}
          </span>

          <section className="day-modal__section">
            <h3 className="day-modal__heading">Compromiso principal</h3>
            <p className="public-readonly__text">
              {record?.commitment || "Sin compromiso registrado."}
            </p>
          </section>

          {record?.tasks?.length > 0 && (
            <section className="day-modal__section">
              <h3 className="day-modal__heading">Tareas del día</h3>
              <ul className="public-readonly__tasks">
                {record.tasks.map((task) => (
                  <li key={task.id}>
                    <span className={`public-readonly__task-check ${task.done ? "is-done" : ""}`}>
                      {task.done && <CheckIcon className="icon-sm" />}
                    </span>
                    <span className={task.done ? "is-done" : ""}>{task.name}</span>
                  </li>
                ))}
              </ul>
              <div className="task-progress">
                <div className="task-progress__track">
                  <div className="task-progress__fill" style={{ width: `${progress.percent}%` }} />
                </div>
                <span className="task-progress__label">
                  {progress.done} de {progress.total} tareas completadas · {progress.percent}%
                </span>
              </div>
            </section>
          )}

          {record?.priority && (
            <section className="day-modal__section">
              <h3 className="day-modal__heading">Prioridad</h3>
              <span className={`priority-chip priority-chip--${record.priority} is-selected`}>
                {record.priority.charAt(0).toUpperCase() + record.priority.slice(1)}
              </span>
            </section>
          )}

          {record?.reminderTime && (
            <section className="day-modal__section">
              <h3 className="day-modal__heading">Recordatorio</h3>
              <p className="public-readonly__text">
                <ClockIcon className="icon-sm" /> {formatTime12h(record.reminderTime)}
              </p>
            </section>
          )}

          {record?.focus?.start && (
            <section className="day-modal__section">
              <h3 className="day-modal__heading">Espacio de concentración</h3>
              <p className="public-readonly__text">
                <FocusIcon className="icon-sm" /> {formatTime12h(record.focus.start)} —{" "}
                {formatTime12h(record.focus.end)}
                {record.focus.end && (
                  <span className="public-readonly__duration">
                    {" "}
                    · {computeDurationLabel(record.focus.start, record.focus.end)}
                  </span>
                )}
              </p>
              {record.focus.objective && (
                <p className="public-readonly__text">{record.focus.objective}</p>
              )}
            </section>
          )}

          {evidenceItems.length > 0 && (
            <section className="day-modal__section">
              <h3 className="day-modal__heading">Evidencias</h3>
              <ul className="evidence-uploader__grid">
                {evidenceItems.map((item, index) => (
                  <li key={item.id} className="evidence-thumb">
                    <button
                      type="button"
                      className="evidence-thumb__image"
                      onClick={() => setViewer({ items: evidenceItems, index })}
                      aria-label={`Ver evidencia ${item.name}`}
                    >
                      <img src={item.url} alt={item.name} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {record?.reflection && (
            <section className="day-modal__section">
              <h3 className="day-modal__heading">Reflexión o avance del día</h3>
              <p className="public-readonly__text">{record.reflection}</p>
            </section>
          )}
        </div>
      </Modal>

      {viewer && (
        <ImageViewer
          items={viewer.items}
          index={viewer.index}
          onClose={() => setViewer(null)}
          onNavigate={(index) => setViewer((v) => ({ ...v, index }))}
        />
      )}
    </>
  );
}
