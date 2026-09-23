import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import * as api from "../lib/api";
import { computeOverallStats } from "../lib/stats";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [profile, setProfile] = useState(api.defaultProfile());
  const [canvas, setCanvas] = useState(api.defaultCanvas());
  const [days, setDays] = useState({});
  const [saveStatus, setSaveStatusState] = useState("idle"); // idle | saving | saved | error
  const [saveError, setSaveError] = useState("");
  const saveStatusTimer = useRef(null);

  const setSaveStatus = useCallback((status, message = "") => {
    clearTimeout(saveStatusTimer.current);
    setSaveStatusState(status);
    setSaveError(status === "error" ? message : "");
    if (status === "saved") {
      saveStatusTimer.current = setTimeout(() => setSaveStatusState("idle"), 2200);
    }
  }, []);

  const ownerId = session?.user?.id || null;

  const loadAll = useCallback(async (uid) => {
    setDataLoading(true);
    try {
      const [profileData, canvasData, daysData] = await Promise.all([
        api.getProfile(uid),
        api.getCanvas(uid),
        api.getAllDays(uid),
      ]);
      setProfile(profileData);
      setCanvas(canvasData);
      setDays(daysData);
    } catch (err) {
      setSaveStatus("error", err.message);
    } finally {
      setDataLoading(false);
    }
  }, [setSaveStatus]);

  useEffect(() => {
    let active = true;
    api.getSession().then((s) => {
      if (!active) return;
      setSession(s);
      setAuthLoading(false);
      if (s?.user) loadAll(s.user.id);
    });
    const unsubscribe = api.onAuthStateChange((s) => {
      setSession(s);
      if (s?.user) {
        loadAll(s.user.id);
      } else {
        setProfile(api.defaultProfile());
        setCanvas(api.defaultCanvas());
        setDays({});
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadAll]);

  const updateProfile = useCallback(
    async (partial) => {
      const next = { ...profile, ...partial };
      setProfile(next);
      setSaveStatus("saving");
      try {
        await api.saveProfile(ownerId, next);
        setSaveStatus("saved");
      } catch (err) {
        setSaveStatus("error", err.message);
        throw err;
      }
    },
    [profile, ownerId, setSaveStatus]
  );

  const updateCanvas = useCallback(
    async (partial) => {
      const next = { ...canvas, ...partial };
      setCanvas(next);
      setSaveStatus("saving");
      try {
        const saved = await api.saveCanvas(ownerId, next);
        setCanvas(saved);
        setSaveStatus("saved");
      } catch (err) {
        setSaveStatus("error", err.message);
        throw err;
      }
    },
    [canvas, ownerId, setSaveStatus]
  );

  const getDayRecord = useCallback(
    (dateKey) => days[dateKey] || api.emptyDayRecord(dateKey),
    [days]
  );

  const saveDayRecord = useCallback(
    async (dateKey, record) => {
      setSaveStatus("saving");
      try {
        const saved = await api.saveDay(ownerId, dateKey, record);
        setDays((prev) => ({ ...prev, [dateKey]: saved }));
        setSaveStatus("saved");
        return saved;
      } catch (err) {
        setSaveStatus("error", err.message);
        throw err;
      }
    },
    [ownerId, setSaveStatus]
  );

  // Evidence files are tracked in their own Supabase table; this only keeps
  // the calendar/stat badges in sync client-side after an upload/delete.
  const setDayEvidenceIds = useCallback((dateKey, evidenceIds) => {
    setDays((prev) => {
      const current = prev[dateKey] || api.emptyDayRecord(dateKey);
      return { ...prev, [dateKey]: { ...current, evidenceIds } };
    });
  }, []);

  const reloadAll = useCallback(() => {
    if (ownerId) loadAll(ownerId);
  }, [ownerId, loadAll]);

  const stats = useMemo(() => computeOverallStats(days), [days]);

  const value = useMemo(
    () => ({
      session,
      ownerId,
      authLoading,
      dataLoading,
      profile,
      updateProfile,
      days,
      getDayRecord,
      saveDayRecord,
      setDayEvidenceIds,
      canvas,
      updateCanvas,
      stats,
      reloadAll,
      saveStatus,
      saveError,
      setSaveStatus,
    }),
    [
      session,
      ownerId,
      authLoading,
      dataLoading,
      profile,
      updateProfile,
      days,
      getDayRecord,
      saveDayRecord,
      setDayEvidenceIds,
      canvas,
      updateCanvas,
      stats,
      reloadAll,
      saveStatus,
      saveError,
      setSaveStatus,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp debe usarse dentro de AppProvider");
  return ctx;
}
