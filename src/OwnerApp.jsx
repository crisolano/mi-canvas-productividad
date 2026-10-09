import { useState } from "react";
import Calendar from "./components/Calendar";
import CanvasView from "./components/CanvasView";
import DayModal from "./components/DayModal";
import EvidenceGallery from "./components/EvidenceGallery";
import GoalProgress from "./components/GoalProgress";
import HistoryView from "./components/HistoryView";
import Login from "./components/Login";
import Nav from "./components/Nav";
import Onboarding from "./components/Onboarding";
import PageHeader from "./components/PageHeader";
import ProgressPanel from "./components/ProgressPanel";
import SettingsPanel from "./components/SettingsPanel";
import ShareModal from "./components/ShareModal";
import { useApp } from "./context/AppContext";

export default function OwnerApp() {
  const { session, authLoading, dataLoading, profile, days, updateProfile } = useApp();
  const [view, setView] = useState("calendar");
  const [selectedDate, setSelectedDate] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  if (authLoading) {
    return <FullScreenMessage text="Cargando…" />;
  }

  if (!session) {
    return <Login />;
  }

  if (dataLoading && !profile.trackingStart) {
    return <FullScreenMessage text="Cargando tu información…" />;
  }

  if (!profile.trackingStart) {
    return <Onboarding onComplete={() => {}} />;
  }

  return (
    <div className="app-shell">
      <Nav
        view={view}
        onNavigate={setView}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenShare={() => setShareOpen(true)}
      />

      <main className="app-main">
        {view === "calendar" && (
          <div className="calendar-view">
            <PageHeader />
            <div className="calendar-view__layout">
              <Calendar days={days} onSelectDay={setSelectedDate} />
              <aside className="calendar-view__sidebar">
                <ProgressPanel onOpenCanvas={() => setView("canvas")} />
                <GoalProgress
                  profile={profile}
                  onChangeTargetDate={(targetDate) => updateProfile({ targetDate })}
                />
              </aside>
            </div>
          </div>
        )}

        {view === "canvas" && <CanvasView />}
        {view === "history" && <HistoryView days={days} onSelectDay={setSelectedDate} />}
        {view === "evidence" && <EvidenceGallery />}
      </main>

      {selectedDate && (
        <DayModal dateKey={selectedDate} onClose={() => setSelectedDate(null)} />
      )}

      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
      {shareOpen && <ShareModal onClose={() => setShareOpen(false)} />}
    </div>
  );
}

function FullScreenMessage({ text }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)", fontSize: 14 }}>
      {text}
    </div>
  );
}
