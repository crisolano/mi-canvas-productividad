import { createContext, useCallback, useContext, useMemo, useState } from "react";
import * as storage from "../lib/storage";
import { computeOverallStats } from "../lib/stats";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [profile, setProfileState] = useState(() => storage.getProfile());
  const [days, setDays] = useState(() => storage.getAllDays());
  const [canvas, setCanvasState] = useState(() => storage.getCanvas());

  const updateProfile = useCallback((partial) => {
    setProfileState((prev) => {
      const next = { ...prev, ...partial };
      storage.saveProfile(next);
      return next;
    });
  }, []);

  const saveDayRecord = useCallback((dateKey, record) => {
    const saved = storage.saveDay(dateKey, record);
    setDays((prev) => ({ ...prev, [dateKey]: saved }));
    return saved;
  }, []);

  const getDayRecord = useCallback(
    (dateKey) => days[dateKey] || storage.emptyDayRecord(dateKey),
    [days]
  );

  // Evidence files live in IndexedDB independently of the draft-until-save
  // fields in the day modal, so their references are persisted immediately
  // to keep localStorage and IndexedDB from drifting apart.
  const updateDayEvidence = useCallback((dateKey, evidenceIds) => {
    setDays((prev) => {
      const current = prev[dateKey] || storage.emptyDayRecord(dateKey);
      const saved = storage.saveDay(dateKey, { ...current, evidenceIds });
      return { ...prev, [dateKey]: saved };
    });
  }, []);

  const updateCanvas = useCallback((partial) => {
    setCanvasState((prev) => {
      const next = storage.saveCanvas({ ...prev, ...partial });
      return next;
    });
  }, []);

  const reloadAll = useCallback(() => {
    setProfileState(storage.getProfile());
    setDays(storage.getAllDays());
    setCanvasState(storage.getCanvas());
  }, []);

  const resetAll = useCallback(() => {
    storage.clearAllLocalData();
    reloadAll();
  }, [reloadAll]);

  const stats = useMemo(() => computeOverallStats(days), [days]);

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
      days,
      getDayRecord,
      saveDayRecord,
      updateDayEvidence,
      canvas,
      updateCanvas,
      stats,
      reloadAll,
      resetAll,
    }),
    [profile, updateProfile, days, getDayRecord, saveDayRecord, updateDayEvidence, canvas, updateCanvas, stats, reloadAll, resetAll]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp debe usarse dentro de AppProvider");
  return ctx;
}
