import { supabase } from '../lib/supabase'
import type { SesionClase } from '../models'

// Curso.obtenerSesiones()
export async function obtenerSesiones(cursoId: number): Promise<SesionClase[]> {
  const { data, error } = await supabase.from('sesion_clase').select('*').eq('curso_id', cursoId).order('fecha')
  if (error) throw new Error(error.message)
  return data.map((f: any) => ({ idSesion: f.id_sesion, cursoId: f.curso_id, fecha: f.fecha, tema: f.tema }))
}
