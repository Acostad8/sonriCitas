"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  nombre: z.string().min(2),
  email: z.string().email(),
  telefono: z.string().optional(),
  password: z.string().min(8)
});

export async function registroAction(formData: FormData) {
  const parsed = schema.safeParse({
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    telefono: formData.get("telefono"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    return { error: "Datos inválidos." };
  }

  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        nombre: parsed.data.nombre,
        telefono: parsed.data.telefono,
        rol: "paciente"
      }
    }
  });

  if (error) {
    return { error: error.message };
  }

  // Si la confirmación de email está desactivada, la sesión queda activa.
  if (data.session) {
    return { redirectTo: "/portal-paciente/mis-citas" };
  }

  return {
    message:
      "Cuenta creada. Revisa tu correo para confirmar la dirección antes de ingresar."
  };
}
