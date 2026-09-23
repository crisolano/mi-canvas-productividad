import { BrowserRouter, Route, Routes } from "react-router-dom";
import OwnerApp from "./OwnerApp";
import PublicProgressPage from "./components/public/PublicProgressPage";
import { AppProvider } from "./context/AppContext";
import { ToastProvider } from "./context/ToastContext";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/progreso/:token" element={<PublicProgressPage />} />
          <Route
            path="/*"
            element={
              <AppProvider>
                <OwnerApp />
              </AppProvider>
            }
          />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
