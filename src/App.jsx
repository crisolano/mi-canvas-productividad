import { useState } from "react";
import Calendar from "./components/Calendar";
import CanvasView from "./components/CanvasView";
import DayModal from "./components/DayModal";
import EvidenceGallery from "./components/EvidenceGallery";
import GoalProgress from "./components/GoalProgress";
import HistoryView from "./components/HistoryView";
import Nav from "./components/Nav";
import Onboarding from "./components/Onboarding";
import PageHeader from "./components/PageHeader";
import ProgressPanel from "./components/ProgressPanel";
import SettingsPanel from "./components/SettingsPanel";
import { AppProvider, useApp } from "./context/AppContext";
import { ToastProvider } from "./context/ToastContext";
import "./lib/seed";
import "./App.css";

function AppShell() {
  const { profile } = useApp();
  const [view, setView] = useState("calendar");
  const [selectedDate, setSelectedDate] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!profile.onboarded) {
    return <Onboarding onComplete={() => {}} />;
  }

  return (
    <div className="app-shell">
      <Nav view={view} onNavigate={setView} onOpenSettings={() => setSettingsOpen(true)} />

      <main className="app-main">
        {view === "calendar" && (
          <div className="calendar-view">
            <PageHeader />
            <div className="calendar-view__layout">
              <Calendar onSelectDay={setSelectedDate} />
              <aside className="calendar-view__sidebar">
                <ProgressPanel onOpenCanvas={() => setView("canvas")} />
                <GoalProgress />
              </aside>
            </div>
          </div>
        )}

        {view === "canvas" && <CanvasView />}
        {view === "history" && <HistoryView onSelectDay={setSelectedDate} />}
        {view === "evidence" && <EvidenceGallery />}
      </main>

      {selectedDate && (
        <DayModal dateKey={selectedDate} onClose={() => setSelectedDate(null)} />
      )}

      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </AppProvider>
  );
}
