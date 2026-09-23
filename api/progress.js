import { createClient } from "@supabase/supabase-js";

// Vercel serverless function — the ONLY place the service_role key is used.
// It bypasses RLS on purpose to build a read-only payload for a validated,
// active share token. Never expose this key to the frontend bundle.

function getAdminClient() {
  const url = process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Faltan variables de entorno del servidor (SUPABASE_SERVICE_ROLE_KEY).");
  }
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

function trimTime(value) {
  return value ? value.slice(0, 5) : null;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  const token = req.query.token;
  if (!token) {
    return res.status(400).json({ error: "Falta el token" });
  }

  let supabase;
  try {
    supabase = getAdminClient();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Error de configuración del servidor" });
  }

  const { data: link, error: linkError } = await supabase
    .from("share_links")
    .select("owner_id, active")
    .eq("token", token)
    .maybeSingle();

  if (linkError) {
    console.error(linkError);
    return res.status(500).json({ error: "Error consultando el enlace" });
  }
  if (!link || !link.active) {
    return res.status(404).json({ error: "Este enlace no existe o fue desactivado." });
  }

  const ownerId = link.owner_id;

  const [profileRes, canvasRes, daysRes, evidencesRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", ownerId).maybeSingle(),
    supabase.from("canvases").select("*").eq("owner_id", ownerId).maybeSingle(),
    supabase.from("days").select("*").eq("owner_id", ownerId),
    supabase
      .from("evidences")
      .select("id, name, storage_path, day_date, created_at")
      .eq("owner_id", ownerId),
  ]);

  for (const result of [profileRes, canvasRes, daysRes, evidencesRes]) {
    if (result.error) {
      console.error(result.error);
      return res.status(500).json({ error: "Error consultando la información" });
    }
  }

  const evidenceRows = evidencesRes.data || [];
  let signedUrls = [];
  if (evidenceRows.length > 0) {
    const { data, error } = await supabase.storage
      .from("evidence")
      .createSignedUrls(
        evidenceRows.map((e) => e.storage_path),
        3600
      );
    if (error) console.error(error);
    signedUrls = data || [];
  }

  const evidenceIdsByDate = {};
  const evidencesById = {};
  evidenceRows.forEach((ev, i) => {
    if (!evidenceIdsByDate[ev.day_date]) evidenceIdsByDate[ev.day_date] = [];
    evidenceIdsByDate[ev.day_date].push(ev.id);
    evidencesById[ev.id] = {
      id: ev.id,
      name: ev.name,
      dayDate: ev.day_date,
      url: signedUrls[i]?.signedUrl || null,
    };
  });

  const canvas = canvasRes.data;
  let lastUpdated = canvas?.updated_at || null;

  const days = {};
  (daysRes.data || []).forEach((row) => {
    days[row.date] = {
      date: row.date,
      commitment: row.commitment || "",
      tasks: row.tasks || [],
      priority: row.priority,
      reminderTime: trimTime(row.reminder_time),
      focus: {
        start: trimTime(row.focus_start) || "",
        end: trimTime(row.focus_end) || "",
        objective: row.focus_objective || "",
      },
      compliance: row.compliance,
      reflection: row.reflection || "",
      evidenceIds: evidenceIdsByDate[row.date] || [],
      updatedAt: row.updated_at,
    };
    if (!lastUpdated || row.updated_at > lastUpdated) lastUpdated = row.updated_at;
  });

  const profile = profileRes.data;

  return res.status(200).json({
    valid: true,
    profile: profile
      ? {
          name: profile.name || "",
          commitment: profile.commitment || "",
          targetDate: profile.target_date,
          trackingStart: profile.tracking_start,
        }
      : null,
    canvas: canvas
      ? {
          commitment: canvas.commitment || "",
          taskOrganization: canvas.task_organization || "",
          priorities: canvas.priorities || "",
          reminders: canvas.reminders || "",
          focusSpaces: canvas.focus_spaces || "",
          tracking: canvas.tracking || "",
          updatedAt: canvas.updated_at,
        }
      : null,
    days,
    evidences: evidencesById,
    lastUpdated,
  });
}
