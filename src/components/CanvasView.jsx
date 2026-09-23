import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import "./CanvasView.css";

const BLOCKS = [
  {
    key: "commitment",
    title: "1. Mi compromiso personal",
    placeholder:
      "Cumplir diariamente las actividades académicas programadas evitando dejarlas para último momento.",
  },
  {
    key: "taskOrganization",
    title: "2. Organización de tareas",
    placeholder:
      "Registraré diariamente las actividades pendientes y las organizaré según su prioridad.",
  },
  {
    key: "priorities",
    title: "3. Prioridades",
    placeholder: "Priorizaré primero las actividades académicas con fecha de entrega más cercana.",
  },
  {
    key: "reminders",
    title: "4. Recordatorios",
    placeholder: "Estableceré recordatorios para evitar olvidar actividades importantes.",
  },
  {
    key: "focusSpaces",
    title: "5. Espacios de concentración",
    placeholder:
      "Separaré espacios específicos del día sin distracciones para trabajar en mis compromisos.",
  },
  {
    key: "tracking",
    title: "6. Seguimiento y evidencias",
    placeholder:
      "Registraré diariamente el cumplimiento y adjuntaré evidencias fotográficas de los avances realizados.",
  },
];

export default function CanvasView() {
  const { canvas, updateCanvas } = useApp();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(canvas);

  useEffect(() => {
    setDraft(canvas);
  }, [canvas]);

  async function handleSave() {
    try {
      await updateCanvas(draft);
      showToast("Canvas guardado correctamente");
    } catch (err) {
      showToast(err.message || "No se pudo guardar el Canvas.", "error");
    }
  }

  return (
    <section className="canvas-view">
      <div className="canvas-view__intro">
        <h1>Mi Canvas de Productividad Personal</h1>
        <p>
          Define en tus propias palabras cómo organizarás tus tareas, prioridades,
          recordatorios, espacios de concentración y seguimiento.
        </p>
      </div>

      <div className="canvas-view__grid">
        {BLOCKS.map((block) => (
          <div className="canvas-block card" key={block.key}>
            <h2 className="canvas-block__title">{block.title}</h2>
            <textarea
              className="textarea canvas-block__textarea"
              rows={4}
              placeholder={block.placeholder}
              value={draft[block.key] || ""}
              onChange={(e) => setDraft((prev) => ({ ...prev, [block.key]: e.target.value }))}
              aria-label={block.title}
            />
          </div>
        ))}
      </div>

      <div className="canvas-view__actions">
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          Guardar Canvas
        </button>
      </div>
    </section>
  );
}
