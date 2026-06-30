"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  redirect: z.string().optional()
});

export async function loginAction(formData: FormData) {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    redirect: formData.get("redirect")
  });

  if (!parsed.success) {
    return { error: "Datos inválidos." };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password
  });

  if (error) {
    return { error: error.message };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión no válida." };

  // Resolver rol para redirección.
  const { data: profile } = await supabase
    .from("profiles")
    .select("rol")
    .eq("id", user.id)
    .single();

  const redirectTo =
    parsed.data.redirect && parsed.data.redirect.length > 0
      ? parsed.data.redirect
      : profile?.rol === "paciente"
        ? "/portal-paciente/mis-citas"
        : "/panel-admin/agenda";

  return { redirectTo };
}
