import { useApp } from "../context/AppContext";
import { CheckIcon, XIcon } from "./icons";
import "./SaveStatusBadge.css";

export default function SaveStatusBadge() {
  const { saveStatus, saveError } = useApp();

  if (saveStatus === "idle") return null;

  return (
    <div className={`save-status save-status--${saveStatus}`} role="status" aria-live="polite">
      {saveStatus === "saving" && (
        <>
          <span className="save-status__spinner" aria-hidden="true" />
          Guardando…
        </>
      )}
      {saveStatus === "saved" && (
        <>
          <CheckIcon className="icon-sm" />
          Guardado correctamente
        </>
      )}
      {saveStatus === "error" && (
        <>
          <XIcon className="icon-sm" />
          Error al guardar{saveError ? `: ${saveError}` : ""}
        </>
      )}
    </div>
  );
}
