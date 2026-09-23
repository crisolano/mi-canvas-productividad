import { toDateKey } from "./dateUtils";
import { generateId } from "./id";
import * as storage from "./storage";

// Dev-only helper to populate a few demo days. Not exposed in the UI;
// trigger manually from the browser console with window.__seedDemoData().
export function seedDemoData() {
  const today = new Date();
  const samples = [
    { offset: -4, compliance: "yes", tasks: 3, done: 3 },
    { offset: -3, compliance: "yes", tasks: 4, done: 4 },
    { offset: -2, compliance: "no", tasks: 2, done: 1 },
    { offset: -1, compliance: "yes", tasks: 5, done: 4 },
    { offset: 0, compliance: null, tasks: 3, done: 1 },
  ];

  samples.forEach((sample, idx) => {
    const date = new Date(today);
    date.setDate(date.getDate() + sample.offset);
    const dateKey = toDateKey(date);
    const tasks = Array.from({ length: sample.tasks }).map((_, i) => ({
      id: generateId(),
      name: `Tarea de ejemplo ${i + 1}`,
      done: i < sample.done,
    }));

    storage.saveDay(dateKey, {
      date: dateKey,
      commitment: "Avanzar en la actividad académica del curso.",
      tasks,
      priority: ["alta", "media", "baja"][idx % 3],
      reminderTime: "18:00",
      focus: { start: "19:00", end: "20:30", objective: "Trabajar sin distracciones." },
      compliance: sample.compliance,
      reflection: "Registro de demostración generado automáticamente.",
      evidenceIds: [],
      updatedAt: new Date().toISOString(),
    });
  });

  console.info("Datos de demostración cargados. Recarga la página para verlos.");
}

if (typeof window !== "undefined") {
  window.__seedDemoData = seedDemoData;
}
