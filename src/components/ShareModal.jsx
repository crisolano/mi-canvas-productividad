import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import * as api from "../lib/api";
import { CopyIcon, LinkOffIcon, ShareIcon } from "./icons";
import Modal from "./Modal";
import "./ShareModal.css";

export default function ShareModal({ onClose }) {
  const { ownerId } = useApp();
  const { showToast } = useToast();
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.getActiveShareLink(ownerId).then((data) => {
      if (!cancelled) {
        setLink(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [ownerId]);

  const url = link ? `${window.location.origin}/progreso/${link.token}` : "";

  async function handleGenerate() {
    setBusy(true);
    try {
      const data = await api.createShareLink(ownerId);
      setLink(data);
    } catch (err) {
      showToast(err.message || "No se pudo generar el enlace.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeactivate() {
    if (!link) return;
    setBusy(true);
    try {
      await api.deactivateShareLink(link.token);
      setLink(null);
      showToast("Enlace desactivado.");
    } catch (err) {
      showToast(err.message || "No se pudo desactivar el enlace.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Enlace copiado correctamente.");
    } catch {
      showToast("No se pudo copiar el enlace.", "error");
    }
  }

  return (
    <Modal title="Compartir mi progreso" onClose={onClose} size="sm">
      <div className="share-modal">
        <p className="share-modal__text">
          Comparte este enlace con tu profesora para que pueda consultar tus avances. Solo
          podrá visualizar la información, sin poder modificarla.
        </p>

        {loading && <p className="share-modal__loading">Cargando…</p>}

        {!loading && link && (
          <>
            <div className="share-modal__link">
              <input
                className="input share-modal__url"
                type="text"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
                aria-label="Enlace para compartir"
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleCopy}
                aria-label="Copiar enlace"
              >
                <CopyIcon className="icon-sm" />
                Copiar enlace
              </button>
            </div>

            <button
              type="button"
              className="btn btn-ghost share-modal__deactivate"
              onClick={handleDeactivate}
              disabled={busy}
            >
              <LinkOffIcon className="icon-sm" />
              Desactivar enlace
            </button>
          </>
        )}

        {!loading && !link && (
          <div className="share-modal__empty">
            <p>Todavía no tienes un enlace activo.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={busy}
            >
              <ShareIcon className="icon-sm" />
              {busy ? "Generando…" : "Generar enlace"}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
