import * as api from "../lib/api";
import { CalendarIcon, CanvasIcon, GalleryIcon, HistoryIcon, LogOutIcon, SettingsIcon, ShareIcon } from "./icons";
import SaveStatusBadge from "./SaveStatusBadge";
import "./Nav.css";

const NAV_ITEMS = [
  { id: "calendar", label: "Calendario", icon: CalendarIcon },
  { id: "canvas", label: "Mi Canvas", icon: CanvasIcon },
  { id: "history", label: "Historial", icon: HistoryIcon },
  { id: "evidence", label: "Evidencias", icon: GalleryIcon },
];

export default function Nav({ view, onNavigate, onOpenSettings, onOpenShare }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar__inner">
          <div className="topbar__brand">
            <span className="topbar__brand-mark">CP</span>
            <span className="topbar__brand-name">Canvas de Productividad</span>
          </div>

          <nav className="topbar__nav" aria-label="Navegación principal">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`topbar__nav-item ${view === id ? "is-active" : ""}`}
                onClick={() => onNavigate(id)}
                aria-current={view === id ? "page" : undefined}
              >
                <Icon className="icon-sm" />
                {label}
              </button>
            ))}
          </nav>

          <div className="topbar__actions">
            <SaveStatusBadge />
            <button type="button" className="btn btn-primary btn-sm topbar__share" onClick={onOpenShare}>
              <ShareIcon className="icon-sm" />
              Compartir progreso
            </button>
            <button
              type="button"
              className="topbar__settings"
              onClick={onOpenSettings}
              aria-label="Configuración"
            >
              <SettingsIcon />
            </button>
            <button
              type="button"
              className="topbar__settings"
              onClick={() => api.signOut()}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOutIcon />
            </button>
          </div>
        </div>
      </header>

      <nav className="bottombar" aria-label="Navegación móvil">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`bottombar__item ${view === id ? "is-active" : ""}`}
            onClick={() => onNavigate(id)}
            aria-current={view === id ? "page" : undefined}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
        <button type="button" className="bottombar__item" onClick={onOpenShare}>
          <ShareIcon />
          <span>Compartir</span>
        </button>
        <button type="button" className="bottombar__item" onClick={onOpenSettings}>
          <SettingsIcon />
          <span>Ajustes</span>
        </button>
      </nav>
    </>
  );
}
