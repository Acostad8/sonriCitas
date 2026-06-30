// Tipos generados desde Supabase con:
//   supabase gen types typescript --project-id nikhkwsgvkmifrsvhwdv > lib/supabase/types.ts
// (o vía MCP `generate_typescript_types`). Regenerar después de cada migración.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      archivos_clinicos: {
        Row: {
          fecha_carga: string
          id: string
          paciente_id: string
          storage_path: string
          tipo: string
        }
        Insert: {
          fecha_carga?: string
          id?: string
          paciente_id: string
          storage_path: string
          tipo: string
        }
        Update: {
          fecha_carga?: string
          id?: string
          paciente_id?: string
          storage_path?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "archivos_clinicos_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_logs: {
        Row: {
          accion: string
          detalle: Json | null
          entidad_afectada: string
          entidad_id: string | null
          fecha: string
          id: string
          profile_id: string | null
        }
        Insert: {
          accion: string
          detalle?: Json | null
          entidad_afectada: string
          entidad_id?: string | null
          fecha?: string
          id?: string
          profile_id?: string | null
        }
        Update: {
          accion?: string
          detalle?: Json | null
          entidad_afectada?: string
          entidad_id?: string | null
          fecha?: string
          id?: string
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ausencias: {
        Row: {
          created_at: string
          empleado_id: string
          fecha_fin: string
          fecha_inicio: string
          id: string
          motivo: string | null
          tipo: string
        }
        Insert: {
          created_at?: string
          empleado_id: string
          fecha_fin: string
          fecha_inicio: string
          id?: string
          motivo?: string | null
          tipo: string
        }
        Update: {
          created_at?: string
          empleado_id?: string
          fecha_fin?: string
          fecha_inicio?: string
          id?: string
          motivo?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ausencias_empleado_id_fkey"
            columns: ["empleado_id"]
            isOneToOne: false
            referencedRelation: "empleados"
            referencedColumns: ["id"]
          },
        ]
      }
      citas: {
        Row: {
          created_at: string
          created_by: string | null
          empleado_id: string
          estado: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          id: string
          notas: string | null
          origen: string
          paciente_id: string
          rango: unknown
          servicio_id: string
          sillon_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          empleado_id: string
          estado?: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          id?: string
          notas?: string | null
          origen?: string
          paciente_id: string
          rango?: unknown
          servicio_id: string
          sillon_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          empleado_id?: string
          estado?: string
          fecha?: string
          hora_fin?: string
          hora_inicio?: string
          id?: string
          notas?: string | null
          origen?: string
          paciente_id?: string
          rango?: unknown
          servicio_id?: string
          sillon_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "citas_empleado_id_fkey"
            columns: ["empleado_id"]
            isOneToOne: false
            referencedRelation: "empleados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citas_sillon_id_fkey"
            columns: ["sillon_id"]
            isOneToOne: false
            referencedRelation: "sillones"
            referencedColumns: ["id"]
          },
        ]
      }
      empleados: {
        Row: {
          cargo: string
          created_at: string
          especialidad: string | null
          estado: string
          id: string
          profile_id: string
          sede_id: string | null
          tarjeta_profesional: string | null
          updated_at: string
        }
        Insert: {
          cargo: string
          created_at?: string
          especialidad?: string | null
          estado?: string
          id?: string
          profile_id: string
          sede_id?: string | null
          tarjeta_profesional?: string | null
          updated_at?: string
        }
        Update: {
          cargo?: string
          created_at?: string
          especialidad?: string | null
          estado?: string
          id?: string
          profile_id?: string
          sede_id?: string | null
          tarjeta_profesional?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "empleados_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "empleados_sede_id_fkey"
            columns: ["sede_id"]
            isOneToOne: false
            referencedRelation: "sedes"
            referencedColumns: ["id"]
          },
        ]
      }
      historia_clinica: {
        Row: {
          cita_id: string | null
          created_at: string
          diagnostico: string | null
          empleado_id: string | null
          fecha: string
          id: string
          observaciones: string | null
          paciente_id: string
          tratamiento_realizado: string | null
        }
        Insert: {
          cita_id?: string | null
          created_at?: string
          diagnostico?: string | null
          empleado_id?: string | null
          fecha?: string
          id?: string
          observaciones?: string | null
          paciente_id: string
          tratamiento_realizado?: string | null
        }
        Update: {
          cita_id?: string | null
          created_at?: string
          diagnostico?: string | null
          empleado_id?: string | null
          fecha?: string
          id?: string
          observaciones?: string | null
          paciente_id?: string
          tratamiento_realizado?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historia_clinica_cita_id_fkey"
            columns: ["cita_id"]
            isOneToOne: false
            referencedRelation: "citas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historia_clinica_empleado_id_fkey"
            columns: ["empleado_id"]
            isOneToOne: false
            referencedRelation: "empleados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historia_clinica_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      horarios_empleado: {
        Row: {
          dia_semana: number
          empleado_id: string
          hora_fin: string
          hora_inicio: string
          id: string
        }
        Insert: {
          dia_semana: number
          empleado_id: string
          hora_fin: string
          hora_inicio: string
          id?: string
        }
        Update: {
          dia_semana?: number
          empleado_id?: string
          hora_fin?: string
          hora_inicio?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "horarios_empleado_empleado_id_fkey"
            columns: ["empleado_id"]
            isOneToOne: false
            referencedRelation: "empleados"
            referencedColumns: ["id"]
          },
        ]
      }
      lista_espera: {
        Row: {
          created_at: string
          empleado_id_preferido: string | null
          estado: string
          id: string
          paciente_id: string
          rango_fecha_fin: string
          rango_fecha_inicio: string
          servicio_id: string
        }
        Insert: {
          created_at?: string
          empleado_id_preferido?: string | null
          estado?: string
          id?: string
          paciente_id: string
          rango_fecha_fin: string
          rango_fecha_inicio: string
          servicio_id: string
        }
        Update: {
          created_at?: string
          empleado_id_preferido?: string | null
          estado?: string
          id?: string
          paciente_id?: string
          rango_fecha_fin?: string
          rango_fecha_inicio?: string
          servicio_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lista_espera_empleado_id_preferido_fkey"
            columns: ["empleado_id_preferido"]
            isOneToOne: false
            referencedRelation: "empleados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lista_espera_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lista_espera_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id"]
          },
        ]
      }
      notificaciones: {
        Row: {
          canal: string
          cita_id: string | null
          error: string | null
          estado_envio: string
          fecha_envio: string | null
          fecha_programada: string
          id: string
          payload: Json | null
          profile_id: string
          tipo: string
        }
        Insert: {
          canal: string
          cita_id?: string | null
          error?: string | null
          estado_envio?: string
          fecha_envio?: string | null
          fecha_programada?: string
          id?: string
          payload?: Json | null
          profile_id: string
          tipo: string
        }
        Update: {
          canal?: string
          cita_id?: string | null
          error?: string | null
          estado_envio?: string
          fecha_envio?: string | null
          fecha_programada?: string
          id?: string
          payload?: Json | null
          profile_id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "notificaciones_cita_id_fkey"
            columns: ["cita_id"]
            isOneToOne: false
            referencedRelation: "citas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notificaciones_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      odontograma: {
        Row: {
          created_at: string
          estado: string
          fecha_registro: string
          id: string
          observaciones: string | null
          paciente_id: string
          pieza_dental: number
        }
        Insert: {
          created_at?: string
          estado: string
          fecha_registro?: string
          id?: string
          observaciones?: string | null
          paciente_id: string
          pieza_dental: number
        }
        Update: {
          created_at?: string
          estado?: string
          fecha_registro?: string
          id?: string
          observaciones?: string | null
          paciente_id?: string
          pieza_dental?: number
        }
        Relationships: [
          {
            foreignKeyName: "odontograma_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      pacientes: {
        Row: {
          alergias: string[] | null
          contacto_emergencia: string | null
          created_at: string
          documento: string | null
          eps: string | null
          fecha_nacimiento: string | null
          id: string
          profile_id: string
          updated_at: string
        }
        Insert: {
          alergias?: string[] | null
          contacto_emergencia?: string | null
          created_at?: string
          documento?: string | null
          eps?: string | null
          fecha_nacimiento?: string | null
          id?: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          alergias?: string[] | null
          contacto_emergencia?: string | null
          created_at?: string
          documento?: string | null
          eps?: string | null
          fecha_nacimiento?: string | null
          id?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pacientes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pagos: {
        Row: {
          cita_id: string
          estado: string
          fecha: string
          id: string
          metodo_pago: string
          monto: number
          referencia_externa: string | null
        }
        Insert: {
          cita_id: string
          estado?: string
          fecha?: string
          id?: string
          metodo_pago: string
          monto: number
          referencia_externa?: string | null
        }
        Update: {
          cita_id?: string
          estado?: string
          fecha?: string
          id?: string
          metodo_pago?: string
          monto?: number
          referencia_externa?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pagos_cita_id_fkey"
            columns: ["cita_id"]
            isOneToOne: false
            referencedRelation: "citas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          nombre: string
          rol: Database["public"]["Enums"]["rol_sistema"]
          telefono: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id: string
          nombre: string
          rol?: Database["public"]["Enums"]["rol_sistema"]
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          nombre?: string
          rol?: Database["public"]["Enums"]["rol_sistema"]
          telefono?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sedes: {
        Row: {
          activo: boolean
          created_at: string
          direccion: string | null
          id: string
          nombre: string
          telefono: string | null
        }
        Insert: {
          activo?: boolean
          created_at?: string
          direccion?: string | null
          id?: string
          nombre: string
          telefono?: string | null
        }
        Update: {
          activo?: boolean
          created_at?: string
          direccion?: string | null
          id?: string
          nombre?: string
          telefono?: string | null
        }
        Relationships: []
      }
      servicios: {
        Row: {
          activo: boolean
          created_at: string
          descripcion: string | null
          duracion_min: number
          especialidad_requerida: string | null
          id: string
          nombre: string
          precio_base: number
        }
        Insert: {
          activo?: boolean
          created_at?: string
          descripcion?: string | null
          duracion_min: number
          especialidad_requerida?: string | null
          id?: string
          nombre: string
          precio_base: number
        }
        Update: {
          activo?: boolean
          created_at?: string
          descripcion?: string | null
          duracion_min?: number
          especialidad_requerida?: string | null
          id?: string
          nombre?: string
          precio_base?: number
        }
        Relationships: []
      }
      servicios_empleado: {
        Row: {
          empleado_id: string
          servicio_id: string
        }
        Insert: {
          empleado_id: string
          servicio_id: string
        }
        Update: {
          empleado_id?: string
          servicio_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "servicios_empleado_empleado_id_fkey"
            columns: ["empleado_id"]
            isOneToOne: false
            referencedRelation: "empleados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "servicios_empleado_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id"]
          },
        ]
      }
      sillones: {
        Row: {
          created_at: string
          estado: string
          id: string
          nombre: string
          sede_id: string
        }
        Insert: {
          created_at?: string
          estado?: string
          id?: string
          nombre: string
          sede_id: string
        }
        Update: {
          created_at?: string
          estado?: string
          id?: string
          nombre?: string
          sede_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sillones_sede_id_fkey"
            columns: ["sede_id"]
            isOneToOne: false
            referencedRelation: "sedes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      current_rol: { Args: never; Returns: Database["public"]["Enums"]["rol_sistema"] }
      is_admin: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
      slots_disponibles: {
        Args: { p_empleado_id: string; p_fecha: string; p_servicio_id: string }
        Returns: { hora_fin: string; hora_inicio: string }[]
      }
    }
    Enums: {
      rol_sistema: "admin" | "recepcion" | "odontologo" | "auxiliar" | "paciente"
    }
    CompositeTypes: { [_ in never]: never }
  }
}
