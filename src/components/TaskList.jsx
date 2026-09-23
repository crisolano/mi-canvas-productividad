import { useState } from "react";
import { generateId } from "../lib/id";
import { PlusIcon, TrashIcon } from "./icons";
import "./TaskList.css";

export default function TaskList({ tasks, onChange }) {
  const [draft, setDraft] = useState("");

  function addTask() {
    const name = draft.trim();
    if (!name) return;
    onChange([...tasks, { id: generateId(), name, done: false }]);
    setDraft("");
  }

  function toggleTask(id) {
    onChange(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTask(id) {
    onChange(tasks.filter((t) => t.id !== id));
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addTask();
    }
  }

  return (
    <div className="task-list">
      {tasks.length > 0 && (
        <ul className="task-list__items">
          {tasks.map((task) => (
            <li key={task.id} className="task-list__item">
              <label className="task-list__checkbox">
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                  aria-label={`Marcar tarea "${task.name}" como completada`}
                />
                <span className={task.done ? "is-done" : ""}>{task.name}</span>
              </label>
              <button
                type="button"
                className="task-list__remove"
                onClick={() => removeTask(task.id)}
                aria-label={`Eliminar tarea "${task.name}"`}
              >
                <TrashIcon className="icon-sm" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="task-list__add">
        <input
          type="text"
          className="input"
          placeholder="Escribe una nueva tarea"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Nombre de la nueva tarea"
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={addTask}>
          <PlusIcon className="icon-sm" />
          Agregar tarea
        </button>
      </div>
    </div>
  );
}
