import { useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import * as api from "../lib/api";
import ConfirmModal from "./ConfirmModal";
import { DownloadIcon, UploadFileIcon } from "./icons";
import Modal from "./Modal";
import "./SettingsPanel.css";

export default function SettingsPanel({ onClose }) {
  const { ownerId, profile, reloadAll } = useApp();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [pendingImport, setPendingImport] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleExport() {
    try {
      const backup = await api.buildBackup(ownerId);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `canvas-productividad-respaldo-${profile.targetDate || "backup"}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Respaldo exportado correctamente");
    } catch (err) {
      showToast(err.message || "No se pudo exportar el respaldo.", "error");
    }
  }

  function handleFileSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        setPendingImport(data);
      } catch {
        showToast("El archivo seleccionado no es un respaldo válido.", "error");
      }
    };
    reader.readAsText(file);
  }

  async function confirmImport() {
    setBusy(true);
    try {
      await api.restoreBackup(ownerId, pendingImport);
      reloadAll();
      showToast("Respaldo importado correctamente");
    } catch (err) {
      showToast(err.message || "No se pudo importar el respaldo.", "error");
    } finally {
      setBusy(false);
      setPendingImport(null);
    }
  }

  async function handleReset() {
    setBusy(true);
    try {
      await api.resetAllData(ownerId);
      reloadAll();
      showToast("Todos los datos han sido eliminados");
      onClose();
    } catch (err) {
      showToast(err.message || "No se pudieron eliminar los datos.", "error");
    } finally {
      setBusy(false);
      setConfirmReset(false);
    }
  }

  return (
    <>
      <Modal title="Configuración" onClose={onClose} size="sm">
        <div className="settings-panel">
          <section className="settings-panel__section">
            <h3>Respaldo de información</h3>
            <p>Descarga o restaura tus registros de productividad en formato JSON.</p>
            <div className="settings-panel__actions">
              <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={busy}>
                <DownloadIcon className="icon-sm" />
                Exportar respaldo
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
              >
                <UploadFileIcon className="icon-sm" />
                Importar respaldo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="visually-hidden"
                onChange={handleFileSelected}
                aria-hidden="true"
                tabIndex={-1}
              />
            </div>
          </section>

          <section className="settings-panel__section settings-panel__section--danger">
            <h3>Zona de riesgo</h3>
            <p>Elimina permanentemente todos los registros, el Canvas y las evidencias de tu cuenta.</p>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmReset(true)}
              disabled={busy}
            >
              Eliminar todos los datos
            </button>
          </section>
        </div>
      </Modal>

      {pendingImport && (
        <ConfirmModal
          title="Importar respaldo"
          message="Esta acción sobrescribirá tus registros actuales con los datos del archivo importado. ¿Deseas continuar?"
          confirmLabel={busy ? "Importando…" : "Importar y sobrescribir"}
          onConfirm={confirmImport}
          onCancel={() => setPendingImport(null)}
        />
      )}

      {confirmReset && (
        <ConfirmModal
          title="Eliminar todos los datos"
          message="Esta acción eliminará todos los registros y no se puede deshacer."
          confirmLabel={busy ? "Eliminando…" : "Eliminar definitivamente"}
          danger
          onConfirm={handleReset}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </>
  );
}
