import { useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "./icons";
import "./ImageViewer.css";

export default function ImageViewer({ items, index, onClose, onNavigate }) {
  const item = items[index];

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && index > 0) onNavigate(index - 1);
      if (e.key === "ArrowRight" && index < items.length - 1) onNavigate(index + 1);
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [index, items.length, onClose, onNavigate]);

  if (!item) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Visor de imagen: ${item.name}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button type="button" className="lightbox__close" onClick={onClose} aria-label="Cerrar visor">
        <XIcon />
      </button>

      {index > 0 && (
        <button
          type="button"
          className="lightbox__nav lightbox__nav--prev"
          onClick={() => onNavigate(index - 1)}
          aria-label="Imagen anterior"
        >
          <ChevronLeftIcon />
        </button>
      )}

      <figure className="lightbox__figure">
        <img src={item.url} alt={item.name} />
        <figcaption>
          {item.name}
          <span className="lightbox__counter">
            {index + 1} / {items.length}
          </span>
        </figcaption>
      </figure>

      {index < items.length - 1 && (
        <button
          type="button"
          className="lightbox__nav lightbox__nav--next"
          onClick={() => onNavigate(index + 1)}
          aria-label="Siguiente imagen"
        >
          <ChevronRightIcon />
        </button>
      )}
    </div>
  );
}
