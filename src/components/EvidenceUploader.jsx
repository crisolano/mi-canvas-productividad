import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "../lib/api";
import { useToast } from "../context/ToastContext";
import { EyeIcon, TrashIcon, UploadIcon } from "./icons";
import "./EvidenceUploader.css";

export default function EvidenceUploader({ ownerId, dateKey, evidenceIds, onChange, onView }) {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef(null);

  const loadItems = useCallback(async () => {
    const records = await api.listEvidenceForDate(ownerId, dateKey);
    setItems(records);
  }, [ownerId, dateKey]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setIsUploading(true);
    const newIds = [];
    for (const file of files) {
      if (!api.ACCEPTED_TYPES.includes(file.type)) {
        showToast(`"${file.name}" no es un formato permitido (JPG, PNG, WEBP).`, "error");
        continue;
      }
      try {
        const id = await api.uploadEvidence({ ownerId, dateKey, file });
        newIds.push(id);
      } catch (err) {
        showToast(err.message || `No se pudo cargar "${file.name}".`, "error");
      }
    }
    if (newIds.length > 0) {
      await loadItems();
      onChange([...(evidenceIds || []), ...newIds]);
    }
    setIsUploading(false);
  }

  async function handleDelete(item) {
    try {
      await api.deleteEvidence(item.id, item.storage_path);
      await loadItems();
      onChange((evidenceIds || []).filter((existing) => existing !== item.id));
    } catch (err) {
      showToast(err.message || "No se pudo eliminar la evidencia.", "error");
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div className="evidence-uploader">
      <div
        className={`evidence-uploader__dropzone ${isDragging ? "is-dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        aria-label="Arrastra tus evidencias aquí o selecciona imágenes"
      >
        <UploadIcon className="icon" />
        <p>
          <strong>Arrastra tus evidencias aquí</strong>
          <br />o haz clic para seleccionar imágenes
        </p>
        <span className="evidence-uploader__hint">JPG, JPEG, PNG o WEBP</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="visually-hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {isUploading && <p className="evidence-uploader__uploading">Procesando imágenes…</p>}

      {items.length > 0 && (
        <ul className="evidence-uploader__grid">
          {items.map((item, index) => (
            <li key={item.id} className="evidence-thumb">
              <button
                type="button"
                className="evidence-thumb__image"
                onClick={() => onView(items, index)}
                aria-label={`Ver evidencia ${item.name}`}
              >
                <img src={item.url} alt={item.name} />
              </button>
              <div className="evidence-thumb__meta">
                <span className="evidence-thumb__name" title={item.name}>
                  {item.name}
                </span>
                <div className="evidence-thumb__actions">
                  <button
                    type="button"
                    className="evidence-thumb__btn"
                    onClick={() => onView(items, index)}
                    aria-label={`Visualizar ${item.name}`}
                  >
                    <EyeIcon className="icon-sm" />
                  </button>
                  <button
                    type="button"
                    className="evidence-thumb__btn evidence-thumb__btn--danger"
                    onClick={() => handleDelete(item)}
                    aria-label={`Eliminar ${item.name}`}
                  >
                    <TrashIcon className="icon-sm" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
