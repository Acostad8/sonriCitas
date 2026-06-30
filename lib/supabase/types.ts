// Tipos generados manualmente. Cuando se aprovisione Supabase, regenerar con:
//   supabase gen types typescript --project-id <ref> > lib/supabase/types.ts

export type Rol = "admin" | "recepcion" | "odontologo" | "auxiliar" | "paciente";

export type EstadoCita =
  | "Programada"
  | "Confirmada"
  | "EnCurso"
  | "Atendida"
  | "Cancelada"
  | "NoAsistio";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          nombre: string;
          rol: Rol;
          telefono: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          nombre: string;
          rol?: Rol;
          telefono?: string | null;
          avatar_url?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      sedes: {
        Row: {
          id: string;
          nombre: string;
          direccion: string | null;
          telefono: string | null;
          activo: boolean;
        };
        Insert: { nombre: string; direccion?: string | null; telefono?: string | null; activo?: boolean };
        Update: Partial<Database["public"]["Tables"]["sedes"]["Insert"]>;
      };
      sillones: {
        Row: { id: string; nombre: string; sede_id: string; estado: string };
        Insert: { nombre: string; sede_id: string; estado?: string };
        Update: Partial<Database["public"]["Tables"]["sillones"]["Insert"]>;
      };
      servicios: {
        Row: {
          id: string;
          nombre: string;
          descripcion: string | null;
          duracion_min: number;
          precio_base: number;
          especialidad_requerida: string | null;
          activo: boolean;
        };
        Insert: {
          nombre: string;
          descripcion?: string | null;
          duracion_min: number;
          precio_base: number;
          especialidad_requerida?: string | null;
          activo?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["servicios"]["Insert"]>;
      };
      empleados: {
        Row: {
          id: string;
          profile_id: string;
          cargo: string;
          especialidad: string | null;
          tarjeta_profesional: string | null;
          sede_id: string | null;
          estado: string;
        };
        Insert: {
          profile_id: string;
          cargo: string;
          especialidad?: string | null;
          tarjeta_profesional?: string | null;
          sede_id?: string | null;
          estado?: string;
        };
        Update: Partial<Database["public"]["Tables"]["empleados"]["Insert"]>;
      };
      horarios_empleado: {
        Row: {
          id: string;
          empleado_id: string;
          dia_semana: number;
          hora_inicio: string;
          hora_fin: string;
        };
        Insert: {
          empleado_id: string;
          dia_semana: number;
          hora_inicio: string;
          hora_fin: string;
        };
        Update: Partial<Database["public"]["Tables"]["horarios_empleado"]["Insert"]>;
      };
      pacientes: {
        Row: {
          id: string;
          profile_id: string;
          documento: string | null;
          fecha_nacimiento: string | null;
          eps: string | null;
          contacto_emergencia: string | null;
          alergias: string[] | null;
        };
        Insert: {
          profile_id: string;
          documento?: string | null;
          fecha_nacimiento?: string | null;
          eps?: string | null;
          contacto_emergencia?: string | null;
          alergias?: string[] | null;
        };
        Update: Partial<Database["public"]["Tables"]["pacientes"]["Insert"]>;
      };
      citas: {
        Row: {
          id: string;
          paciente_id: string;
          empleado_id: string;
          sillon_id: string | null;
          servicio_id: string;
          fecha: string;
          hora_inicio: string;
          hora_fin: string;
          estado: EstadoCita;
          origen: "web" | "recepcion";
          notas: string | null;
          created_at: string;
        };
        Insert: {
          paciente_id: string;
          empleado_id: string;
          sillon_id?: string | null;
          servicio_id: string;
          fecha: string;
          hora_inicio: string;
          hora_fin: string;
          estado?: EstadoCita;
          origen?: "web" | "recepcion";
          notas?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["citas"]["Insert"]>;
      };
    };
    Functions: {
      slots_disponibles: {
        Args: { p_empleado_id: string; p_servicio_id: string; p_fecha: string };
        Returns: { hora_inicio: string; hora_fin: string }[];
      };
    };
  };
}
