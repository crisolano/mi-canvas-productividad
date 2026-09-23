import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Calendar from "../Calendar";
import HistoryView from "../HistoryView";
import GoalProgress from "../GoalProgress";
import { computeOverallStats } from "../../lib/stats";
import { formatDateTime12h } from "../../lib/dateUtils";
import { PrinterIcon, LockIcon } from "../icons";
import PublicHeader from "./PublicHeader";
import PublicCanvas from "./PublicCanvas";
import PublicTimeline from "./PublicTimeline";
import PublicDayModal from "./PublicDayModal";
import "./PublicView.css";
import "./PublicPrint.css";

export default function PublicProgressPage() {
  const { token } = useParams();
  const [state, setState] = useState({ status: "loading", data: null, error: "" });
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading", data: null, error: "" });

    fetch(`/api/progress?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const body = await res.json();
        if (cancelled) return;
        if (!res.ok || !body.valid) {
          setState({ status: "error", data: null, error: body.error || "Enlace no válido." });
          return;
        }
        setState({ status: "ready", data: body, error: "" });
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            status: "error",
            data: null,
            error: "No se pudo conectar con el servidor. Intenta de nuevo más tarde.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const stats = useMemo(
    () => (state.data ? computeOverallStats(state.data.days) : null),
    [state.data]
  );

  if (state.status === "loading") {
    return (
      <div className="public-page">
        <div className="public-page__state">Cargando seguimiento…</div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="public-page">
        <div className="public-page__state">
          <div className="public-page__state-inner">
            <LockIcon className="icon public-page__state-icon" />
            <p>{state.error}</p>
          </div>
        </div>
      </div>
    );
  }

  const { profile, canvas, days, evidences, lastUpdated } = state.data;

  return (
    <div className="public-page">
      <header className="public-page__topbar public-page__no-print">
        <div className="public-page__topbar-brand">
          <span className="public-page__badge">
            <LockIcon className="icon-sm" />
            Solo lectura
          </span>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
          <PrinterIcon className="icon-sm" />
          Imprimir / Guardar como PDF
        </button>
      </header>

      <main className="public-page__main">
        <PublicHeader profile={profile} stats={stats} />
        <GoalProgress profile={profile} />

        <section className="public-section card">
          <h2 className="public-section__title">Calendario de seguimiento</h2>
          <Calendar days={days} onSelectDay={setSelectedDate} />
        </section>

        <PublicTimeline days={days} />

        <section className="public-section card">
          <h2 className="public-section__title">Historial de avances</h2>
          <HistoryView days={days} onSelectDay={setSelectedDate} />
        </section>

        <PublicCanvas canvas={canvas} />

        <p className="public-footer">
          {lastUpdated
            ? `Última actualización: ${formatDateTime12h(lastUpdated)}`
            : "Todavía no hay registros."}
        </p>
      </main>

      {selectedDate && (
        <PublicDayModal
          dateKey={selectedDate}
          record={days[selectedDate]}
          evidencesById={evidences}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  );
}
