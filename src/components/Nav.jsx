import { CalendarIcon, CanvasIcon, GalleryIcon, HistoryIcon, SettingsIcon } from "./icons";
import "./Nav.css";

const NAV_ITEMS = [
  { id: "calendar", label: "Calendario", icon: CalendarIcon },
  { id: "canvas", label: "Mi Canvas", icon: CanvasIcon },
  { id: "history", label: "Historial", icon: HistoryIcon },
  { id: "evidence", label: "Evidencias", icon: GalleryIcon },
];

export default function Nav({ view, onNavigate, onOpenSettings }) {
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

          <button
            type="button"
            className="topbar__settings"
            onClick={onOpenSettings}
            aria-label="Configuración"
          >
            <SettingsIcon />
          </button>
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
        <button type="button" className="bottombar__item" onClick={onOpenSettings}>
          <SettingsIcon />
          <span>Ajustes</span>
        </button>
      </nav>
    </>
  );
}
