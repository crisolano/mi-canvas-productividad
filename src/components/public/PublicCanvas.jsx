import "../CanvasView.css";

const BLOCKS = [
  { key: "commitment", title: "1. Mi compromiso personal" },
  { key: "taskOrganization", title: "2. Organización de tareas" },
  { key: "priorities", title: "3. Prioridades" },
  { key: "reminders", title: "4. Recordatorios" },
  { key: "focusSpaces", title: "5. Espacios de concentración" },
  { key: "tracking", title: "6. Seguimiento y evidencias" },
];

export default function PublicCanvas({ canvas }) {
  return (
    <section className="canvas-view public-section card">
      <h2 className="public-section__title">Mi Canvas de Productividad Personal</h2>
      <div className="canvas-view__grid">
        {BLOCKS.map((block) => (
          <div className="canvas-block card" key={block.key}>
            <h3 className="canvas-block__title">{block.title}</h3>
            <p className="public-readonly__text">
              {canvas?.[block.key] || "Sin definir."}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
