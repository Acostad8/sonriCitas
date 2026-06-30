// supabase/functions/notif-cita/index.ts
//
// Procesa la cola `public.notificaciones` (canal = 'email', estado_envio = 'pendiente')
// y envía cada correo vía Resend. Pensada para ser invocada:
//   1. Cada N minutos por un schedule (pg_cron + http extension, o Supabase Cron).
//   2. Manualmente desde el dashboard tras crear / cancelar citas para depuración.
//
// Variables de entorno requeridas:
//   - SUPABASE_URL              (inyectada automáticamente por Supabase)
//   - SUPABASE_SERVICE_ROLE_KEY (inyectada automáticamente)
//   - RESEND_API_KEY            (configurar en Settings → Functions → Secrets)
//   - RESEND_FROM_EMAIL         (ej: "SonriCitas <citas@tu-dominio.com>")
//
// Salida JSON:
//   { procesadas: N, enviadas: M, fallidas: K }
//
// Si RESEND_API_KEY no está configurada, marca las notificaciones como
// fallidas con motivo "missing_resend_api_key" y devuelve 200.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type Notif = {
  id: string;
  profile_id: string;
  cita_id: string | null;
  tipo: "confirmacion" | "recordatorio" | "cancelacion" | "reprogramacion";
  canal: "email" | "sms" | "whatsapp" | "push";
  payload: Record<string, unknown> | null;
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const RESEND_FROM = Deno.env.get("RESEND_FROM_EMAIL") ?? "SonriCitas <onboarding@resend.dev>";

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { autoRefreshToken: false, persistSession: false }
});

function asuntoYTexto(notif: Notif, nombre: string) {
  const p = notif.payload ?? {};
  const fecha = String(p["fecha"] ?? "");
  const hora = String(p["hora"] ?? "").slice(0, 5);
  switch (notif.tipo) {
    case "confirmacion":
      return {
        asunto: "Tu cita en SonriCitas está confirmada",
        html: `<p>Hola ${nombre},</p><p>Tu cita está agendada para el <strong>${fecha}</strong> a las <strong>${hora}</strong>.</p><p>Te esperamos.</p>`
      };
    case "cancelacion":
      return {
        asunto: "Tu cita fue cancelada",
        html: `<p>Hola ${nombre},</p><p>La cita del <strong>${fecha}</strong> a las <strong>${hora}</strong> fue cancelada.</p><p>Si no fuiste tú, contáctanos.</p>`
      };
    case "recordatorio":
      return {
        asunto: "Recordatorio: cita en SonriCitas",
        html: `<p>Hola ${nombre},</p><p>Te recordamos tu cita del <strong>${fecha}</strong> a las <strong>${hora}</strong>.</p>`
      };
    default:
      return {
        asunto: "Actualización de tu cita",
        html: `<p>Hola ${nombre},</p><p>Tu cita del ${fecha} a las ${hora} fue actualizada.</p>`
      };
  }
}

async function enviar(email: string, nombre: string, notif: Notif) {
  const { asunto, html } = asuntoYTexto(notif, nombre);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ from: RESEND_FROM, to: email, subject: asunto, html })
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Resend ${res.status}: ${text}`);
  }
}

Deno.serve(async () => {
  const { data: pendientes, error } = await supabase
    .from("notificaciones")
    .select("id, profile_id, cita_id, tipo, canal, payload")
    .eq("canal", "email")
    .eq("estado_envio", "pendiente")
    .lte("fecha_programada", new Date().toISOString())
    .limit(50);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  let enviadas = 0;
  let fallidas = 0;

  for (const notif of (pendientes ?? []) as Notif[]) {
    if (!RESEND_API_KEY) {
      await supabase
        .from("notificaciones")
        .update({ estado_envio: "fallido", error: "missing_resend_api_key" })
        .eq("id", notif.id);
      fallidas++;
      continue;
    }

    // Recuperar email + nombre del profile (auth.users tiene el email)
    const { data: profile } = await supabase
      .from("profiles")
      .select("nombre")
      .eq("id", notif.profile_id)
      .single();

    const { data: authUser } = await supabase.auth.admin.getUserById(notif.profile_id);
    const email = authUser?.user?.email;

    if (!email || !profile) {
      await supabase
        .from("notificaciones")
        .update({ estado_envio: "fallido", error: "profile_o_email_no_encontrado" })
        .eq("id", notif.id);
      fallidas++;
      continue;
    }

    try {
      await enviar(email, profile.nombre, notif);
      await supabase
        .from("notificaciones")
        .update({ estado_envio: "enviado", fecha_envio: new Date().toISOString(), error: null })
        .eq("id", notif.id);
      enviadas++;
    } catch (e) {
      await supabase
        .from("notificaciones")
        .update({ estado_envio: "fallido", error: String(e) })
        .eq("id", notif.id);
      fallidas++;
    }
  }

  return new Response(
    JSON.stringify({ procesadas: pendientes?.length ?? 0, enviadas, fallidas }),
    { headers: { "Content-Type": "application/json" } }
  );
});
