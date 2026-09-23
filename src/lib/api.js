import { EVIDENCE_BUCKET, supabase } from "./supabaseClient";
import { ACCEPTED_TYPES, compressImage, extensionFor } from "./image";
import { generateId } from "./id";
import { TARGET_DATE } from "./dateUtils";

export { ACCEPTED_TYPES };

const SIGNED_URL_TTL = 60 * 60; // 1 hour, plenty for a single viewing session

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export function emptyDayRecord(dateKey) {
  return {
    date: dateKey,
    commitment: "",
    tasks: [],
    priority: null,
    reminderTime: null,
    focus: { start: "", end: "", objective: "" },
    compliance: null,
    reflection: "",
    evidenceIds: [],
    updatedAt: null,
  };
}

export const defaultProfile = () => ({
  name: "",
  commitment: "",
  targetDate: TARGET_DATE,
  trackingStart: null,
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

export async function getProfile(ownerId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", ownerId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return defaultProfile();
  return {
    name: data.name || "",
    commitment: data.commitment || "",
    targetDate: data.target_date || TARGET_DATE,
    trackingStart: data.tracking_start,
  };
}

export async function saveProfile(ownerId, profile) {
  const payload = {
    id: ownerId,
    name: profile.name ?? "",
    commitment: profile.commitment ?? "",
    target_date: profile.targetDate ?? TARGET_DATE,
    tracking_start: profile.trackingStart ?? null,
  };
  const { error } = await supabase.from("profiles").upsert(payload);
  if (error) throw error;
  return profile;
}

// ---------------------------------------------------------------------------
// Canvas
// ---------------------------------------------------------------------------

export async function getCanvas(ownerId) {
  const { data, error } = await supabase
    .from("canvases")
    .select("*")
    .eq("owner_id", ownerId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return defaultCanvas();
  return {
    commitment: data.commitment || "",
    taskOrganization: data.task_organization || "",
    priorities: data.priorities || "",
    reminders: data.reminders || "",
    focusSpaces: data.focus_spaces || "",
    tracking: data.tracking || "",
    updatedAt: data.updated_at,
  };
}

export async function saveCanvas(ownerId, canvas) {
  const payload = {
    owner_id: ownerId,
    commitment: canvas.commitment ?? "",
    task_organization: canvas.taskOrganization ?? "",
    priorities: canvas.priorities ?? "",
    reminders: canvas.reminders ?? "",
    focus_spaces: canvas.focusSpaces ?? "",
    tracking: canvas.tracking ?? "",
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from("canvases").upsert(payload);
  if (error) throw error;
  return { ...canvas, updatedAt: payload.updated_at };
}

// ---------------------------------------------------------------------------
// Days
// ---------------------------------------------------------------------------

function rowToDay(row, evidenceIds) {
  return {
    date: row.date,
    commitment: row.commitment || "",
    tasks: row.tasks || [],
    priority: row.priority,
    reminderTime: row.reminder_time ? row.reminder_time.slice(0, 5) : null,
    focus: {
      start: row.focus_start ? row.focus_start.slice(0, 5) : "",
      end: row.focus_end ? row.focus_end.slice(0, 5) : "",
      objective: row.focus_objective || "",
    },
    compliance: row.compliance,
    reflection: row.reflection || "",
    evidenceIds: evidenceIds || [],
    updatedAt: row.updated_at,
  };
}

export async function getAllDays(ownerId) {
  const [daysRes, evidencesRes] = await Promise.all([
    supabase.from("days").select("*").eq("owner_id", ownerId),
    supabase.from("evidences").select("id, day_date").eq("owner_id", ownerId),
  ]);
  if (daysRes.error) throw daysRes.error;
  if (evidencesRes.error) throw evidencesRes.error;

  const evidenceIdsByDate = new Map();
  for (const ev of evidencesRes.data) {
    if (!evidenceIdsByDate.has(ev.day_date)) evidenceIdsByDate.set(ev.day_date, []);
    evidenceIdsByDate.get(ev.day_date).push(ev.id);
  }

  const days = {};
  for (const row of daysRes.data) {
    days[row.date] = rowToDay(row, evidenceIdsByDate.get(row.date));
  }
  return days;
}

export async function saveDay(ownerId, dateKey, record) {
  const payload = {
    owner_id: ownerId,
    date: dateKey,
    commitment: record.commitment ?? "",
    tasks: record.tasks ?? [],
    priority: record.priority ?? null,
    reminder_time: record.reminderTime || null,
    focus_start: record.focus?.start || null,
    focus_end: record.focus?.end || null,
    focus_objective: record.focus?.objective ?? "",
    compliance: record.compliance ?? null,
    reflection: record.reflection ?? "",
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from("days")
    .upsert(payload, { onConflict: "owner_id,date" })
    .select()
    .single();
  if (error) throw error;
  return rowToDay(data, record.evidenceIds);
}

// ---------------------------------------------------------------------------
// Evidences (Supabase Storage + metadata table)
// ---------------------------------------------------------------------------

export async function listEvidenceForDate(ownerId, dateKey) {
  const { data, error } = await supabase
    .from("evidences")
    .select("id, name, storage_path, created_at")
    .eq("owner_id", ownerId)
    .eq("day_date", dateKey)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return attachSignedUrls(data);
}

export async function listAllEvidence(ownerId) {
  const { data, error } = await supabase
    .from("evidences")
    .select("id, name, storage_path, day_date, created_at")
    .eq("owner_id", ownerId)
    .order("day_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return attachSignedUrls(data);
}

async function attachSignedUrls(rows) {
  if (!rows || rows.length === 0) return [];
  const paths = rows.map((r) => r.storage_path);
  const { data, error } = await supabase.storage
    .from(EVIDENCE_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL);
  if (error) throw error;
  return rows.map((row, i) => ({ ...row, url: data[i]?.signedUrl || null }));
}

export async function uploadEvidence({ ownerId, dateKey, file }) {
  const blob = await compressImage(file);
  const id = generateId();
  const path = `${ownerId}/${dateKey}/${id}.${extensionFor(blob.type)}`;

  const { error: uploadError } = await supabase.storage
    .from(EVIDENCE_BUCKET)
    .upload(path, blob, { contentType: blob.type, upsert: false });
  if (uploadError) throw uploadError;

  const { error: insertError } = await supabase.from("evidences").insert({
    id,
    owner_id: ownerId,
    day_date: dateKey,
    storage_path: path,
    name: file.name,
  });
  if (insertError) {
    await supabase.storage.from(EVIDENCE_BUCKET).remove([path]);
    throw insertError;
  }

  return id;
}

export async function deleteEvidence(evidenceId, storagePath) {
  const { error: storageError } = await supabase.storage
    .from(EVIDENCE_BUCKET)
    .remove([storagePath]);
  if (storageError) throw storageError;

  const { error } = await supabase.from("evidences").delete().eq("id", evidenceId);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Share links
// ---------------------------------------------------------------------------

export async function getActiveShareLink(ownerId) {
  const { data, error } = await supabase
    .from("share_links")
    .select("token, active, created_at")
    .eq("owner_id", ownerId)
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createShareLink(ownerId) {
  await supabase
    .from("share_links")
    .update({ active: false })
    .eq("owner_id", ownerId)
    .eq("active", true);

  const { data, error } = await supabase
    .from("share_links")
    .insert({ owner_id: ownerId })
    .select("token, active, created_at")
    .single();
  if (error) throw error;
  return data;
}

export async function deactivateShareLink(token) {
  const { error } = await supabase.from("share_links").update({ active: false }).eq("token", token);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Backup / reset (data only — never touches the auth account)
// ---------------------------------------------------------------------------

export async function buildBackup(ownerId) {
  const [profile, canvas, days] = await Promise.all([
    getProfile(ownerId),
    getCanvas(ownerId),
    getAllDays(ownerId),
  ]);
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    profile,
    canvas,
    days,
  };
}

export async function restoreBackup(ownerId, data) {
  if (!data || typeof data !== "object") throw new Error("Archivo de respaldo inválido");
  if (data.profile) await saveProfile(ownerId, data.profile);
  if (data.canvas) await saveCanvas(ownerId, data.canvas);
  if (data.days) {
    for (const [dateKey, record] of Object.entries(data.days)) {
      await saveDay(ownerId, dateKey, record);
    }
  }
}

export async function resetAllData(ownerId) {
  const { data: evidences, error: evError } = await supabase
    .from("evidences")
    .select("storage_path")
    .eq("owner_id", ownerId);
  if (evError) throw evError;

  if (evidences.length > 0) {
    const paths = evidences.map((e) => e.storage_path);
    await supabase.storage.from(EVIDENCE_BUCKET).remove(paths);
  }

  await Promise.all([
    supabase.from("evidences").delete().eq("owner_id", ownerId),
    supabase.from("days").delete().eq("owner_id", ownerId),
    supabase.from("share_links").delete().eq("owner_id", ownerId),
  ]);

  await saveCanvas(ownerId, defaultCanvas());
  await saveProfile(ownerId, { ...defaultProfile(), trackingStart: null });
}
