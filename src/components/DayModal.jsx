import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { formatFullDate } from "../lib/dateUtils";
import { getTaskProgress } from "../lib/stats";
import { capitalize } from "../lib/textUtils";
import ComplianceSwitch from "./ComplianceSwitch";
import EvidenceUploader from "./EvidenceUploader";
import FocusSession from "./FocusSession";
import ImageViewer from "./ImageViewer";
import Modal from "./Modal";
import PrioritySelector from "./PrioritySelector";
import ReminderPicker from "./ReminderPicker";
import TaskList from "./TaskList";
import "./DayModal.css";

export default function DayModal({ dateKey, onClose }) {
  const { ownerId, getDayRecord, saveDayRecord, setDayEvidenceIds } = useApp();
  const { showToast } = useToast();

  const [draft, setDraft] = useState(() => getDayRecord(dateKey));
  const [viewer, setViewer] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(getDayRecord(dateKey));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateKey]);

  function update(partial) {
    setDraft((prev) => ({ ...prev, ...partial }));
  }

  function handleEvidenceChange(evidenceIds) {
    update({ evidenceIds });
    setDayEvidenceIds(dateKey, evidenceIds);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveDayRecord(dateKey, draft);
      showToast("Registro guardado correctamente");
      onClose();
    } catch (err) {
      showToast(err.message || "No se pudo guardar el registro.", "error");
    } finally {
      setSaving(false);
    }
  }

  const taskProgress = getTaskProgress(draft);

  return (
    <>
      <Modal
        title="Registro del día"
        subtitle={capitalize(formatFullDate(dateKey))}
        onClose={onClose}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Guardando…" : "Guardar registro"}
            </button>
          </>
        }
      >
        <div className="day-modal">
          <section className="day-modal__section">
            <label className="day-modal__label" htmlFor="commitment">
              ¿Cuál es mi compromiso principal de hoy?
            </label>
            <textarea
              id="commitment"
              className="textarea"
              rows={2}
              placeholder="Finalizar la actividad pendiente del curso."
              value={draft.commitment}
              onChange={(e) => update({ commitment: e.target.value })}
            />
          </section>

          <section className="day-modal__section">
            <h3 className="day-modal__heading">Tareas del día</h3>
            <TaskList tasks={draft.tasks} onChange={(tasks) => update({ tasks })} />
          </section>

          <section className="day-modal__section">
            <h3 className="day-modal__heading">Prioridad</h3>
            <PrioritySelector value={draft.priority} onChange={(priority) => update({ priority })} />
          </section>

          <section className="day-modal__section">
            <h3 className="day-modal__heading">Recordatorio</h3>
            <ReminderPicker
              value={draft.reminderTime}
              onChange={(reminderTime) => update({ reminderTime })}
            />
          </section>

          <section className="day-modal__section">
            <h3 className="day-modal__heading">Espacio de concentración</h3>
            <FocusSession value={draft.focus} onChange={(focus) => update({ focus })} />
          </section>

          <section className="day-modal__section">
            <ComplianceSwitch
              value={draft.compliance}
              onChange={(compliance) => update({ compliance })}
            />
          </section>

          {taskProgress.total > 0 && (
            <section className="day-modal__section">
              <h3 className="day-modal__heading">Nivel de cumplimiento</h3>
              <div className="task-progress">
                <div className="task-progress__track">
                  <div
                    className="task-progress__fill"
                    style={{ width: `${taskProgress.percent}%` }}
                  />
                </div>
                <span className="task-progress__label">
                  {taskProgress.done} de {taskProgress.total} tareas completadas ·{" "}
                  {taskProgress.percent}%
                </span>
              </div>
            </section>
          )}

          <section className="day-modal__section">
            <h3 className="day-modal__heading">Evidencias</h3>
            <p className="day-modal__hint">
              Adjunta fotografías que demuestren el cumplimiento de tus actividades.
            </p>
            <EvidenceUploader
              ownerId={ownerId}
              dateKey={dateKey}
              evidenceIds={draft.evidenceIds}
              onChange={handleEvidenceChange}
              onView={(items, index) => setViewer({ items, index })}
            />
          </section>

          <section className="day-modal__section">
            <label className="day-modal__label" htmlFor="reflection">
              Reflexión o avance del día
            </label>
            <textarea
              id="reflection"
              className="textarea"
              rows={3}
              placeholder="¿Qué logré hoy?, ¿qué dificultad encontré?, ¿qué puedo mejorar mañana?"
              value={draft.reflection}
              onChange={(e) => update({ reflection: e.target.value })}
            />
          </section>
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
