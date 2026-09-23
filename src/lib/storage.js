import { TARGET_DATE } from "./dateUtils";

const KEYS = {
  profile: "canvasApp.profile",
  days: "canvasApp.days",
  canvas: "canvasApp.canvas",
  settings: "canvasApp.settings",
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`No se pudo leer ${key} de localStorage`, err);
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`No se pudo guardar ${key} en localStorage`, err);
  }
}

export const defaultProfile = () => ({
  name: "",
  commitment: "",
  targetDate: TARGET_DATE,
  trackingStart: null,
  onboarded: false,
});

export const defaultCanvas = () => ({
  commitment: "",
  taskOrganization: "",
  priorities: "",
  reminders: "",
  focusSpaces: "",
  tracking: "",
  updatedAt: null,
});

export function emptyDayRecord(dateKey) {
  return {
    date: dateKey,
    commitment: "",
    tasks: [],
    priority: null,
    reminderTime: null,
    focus: { start: "", end: "", objective: "" },
    compliance: null, // 'yes' | 'no' | null (pending)
    reflection: "",
    evidenceIds: [],
    updatedAt: null,
  };
}

export function getProfile() {
  return { ...defaultProfile(), ...readJSON(KEYS.profile, {}) };
}

export function saveProfile(profile) {
  writeJSON(KEYS.profile, profile);
}

export function getAllDays() {
  return readJSON(KEYS.days, {});
}

export function getDay(dateKey) {
  const days = getAllDays();
  return days[dateKey] || null;
}

export function saveDay(dateKey, record) {
  const days = getAllDays();
  days[dateKey] = { ...record, date: dateKey, updatedAt: new Date().toISOString() };
  writeJSON(KEYS.days, days);
  return days[dateKey];
}

export function replaceAllDays(days) {
  writeJSON(KEYS.days, days);
}

export function getCanvas() {
  return { ...defaultCanvas(), ...readJSON(KEYS.canvas, {}) };
}

export function saveCanvas(canvas) {
  const withTimestamp = { ...canvas, updatedAt: new Date().toISOString() };
  writeJSON(KEYS.canvas, withTimestamp);
  return withTimestamp;
}

export function getSettings() {
  return readJSON(KEYS.settings, { devSeedApplied: false });
}

export function saveSettings(settings) {
  writeJSON(KEYS.settings, settings);
}

export function buildBackup() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: getProfile(),
    canvas: getCanvas(),
    days: getAllDays(),
  };
}

export function restoreBackup(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Archivo de respaldo inválido");
  }
  if (data.profile) saveProfile(data.profile);
  if (data.canvas) saveCanvas(data.canvas);
  if (data.days) replaceAllDays(data.days);
}

export function clearAllLocalData() {
  localStorage.removeItem(KEYS.profile);
  localStorage.removeItem(KEYS.days);
  localStorage.removeItem(KEYS.canvas);
  localStorage.removeItem(KEYS.settings);
}
