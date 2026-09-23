import { useCallback, useEffect, useRef, useState } from "react";
import * as db from "../lib/db";
import { generateId } from "../lib/id";
import { useToast } from "../context/ToastContext";
import { EyeIcon, TrashIcon, UploadIcon } from "./icons";
import "./EvidenceUploader.css";

export default function EvidenceUploader({ dateKey, evidenceIds, onChange, onView }) {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef(null);
  const urlsRef = useRef(new Map());

  const loadItems = useCallback(async () => {
    const records = await db.getEvidencesByIds(evidenceIds || []);
    const ordered = (evidenceIds || [])
      .map((id) => records.find((r) => r.id === id))
      .filter(Boolean);

    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current = new Map();

    const withUrls = ordered.map((record) => {
      const url = URL.createObjectURL(record.blob);
      urlsRef.current.set(record.id, url);
      return { ...record, url };
    });
    setItems(withUrls);
  }, [evidenceIds]);

  useEffect(() => {
    loadItems();
    return () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [loadItems]);

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setIsUploading(true);
    const newIds = [];
    for (const file of files) {
      if (!db.ACCEPTED_TYPES.includes(file.type)) {
        showToast(`"${file.name}" no es un formato permitido (JPG, PNG, WEBP).`, "error");
        continue;
      }
      try {
        const id = generateId();
        await db.addEvidence({ id, date: dateKey, name: file.name, file });
        newIds.push(id);
      } catch (err) {
        showToast(err.message || `No se pudo cargar "${file.name}".`, "error");
      }
    }
    setIsUploading(false);
    if (newIds.length > 0) {
      onChange([...(evidenceIds || []), ...newIds]);
    }
  }

  async function handleDelete(id) {
    await db.deleteEvidence(id);
    onChange((evidenceIds || []).filter((existing) => existing !== id));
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
                    onClick={() => handleDelete(item.id)}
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
