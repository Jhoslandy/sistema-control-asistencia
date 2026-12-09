import { supabase } from '../lib/supabase'
import type { Usuario } from '../models'

export async function autenticar(correo: string, password: string): Promise<string> {
  const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password })
  if (!error) return ''
  if (error.status === 400) return 'Correo o contraseña incorrectos'
  return `No se pudo conectar con el servidor (${error.status ?? ''} ${error.message})`
}

export async function cerrarSesion(): Promise<void> {
  await supabase.auth.signOut()
}

export async function obtenerPerfil(): Promise<Usuario | null> {
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return null
  const { data } = await supabase
    .from('usuario')
    .select('id_usuario, nombre, correo, rol')
    .eq('auth_id', auth.user.id)
    .maybeSingle()
  if (!data) return null
  return { idUsuario: data.id_usuario, nombre: data.nombre, correo: data.correo, rol: data.rol }
}

// Usuarios con rol Docente (para asignarles materias)
export async function listarDocentes(): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from('usuario')
    .select('id_usuario, nombre, correo, rol')
    .eq('rol', 'Docente')
    .order('nombre')
  if (error) throw new Error(error.message)
  return data.map((f: any) => ({ idUsuario: f.id_usuario, nombre: f.nombre, correo: f.correo, rol: f.rol }))
}
