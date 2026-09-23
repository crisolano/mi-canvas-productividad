import { useEffect, useId, useRef } from "react";
import { XIcon } from "./icons";
import "./Modal.css";

export default function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = "md",
  labelledBy,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    dialogRef.current?.focus();
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
      if (e.key === "Tab") {
        const focusables = dialogRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="modal-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div
        className={`modal-sheet modal-sheet--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || titleId}
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="modal-sheet__grabber" aria-hidden="true" />
        <header className="modal-sheet__header">
          <div>
            <h2 id={titleId} className="modal-sheet__title">
              {title}
            </h2>
            {subtitle && <p className="modal-sheet__subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="modal-sheet__close"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <XIcon />
          </button>
        </header>
        <div className="modal-sheet__body">{children}</div>
        {footer && <footer className="modal-sheet__footer">{footer}</footer>}
      </div>
    </div>
  );
}
