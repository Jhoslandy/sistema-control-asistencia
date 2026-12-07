import { supabase } from '../lib/supabase'
import type { Estudiante } from '../models'
import { aEstudiante } from './estudianteService'

export async function listarInscritos(cursoId: number): Promise<Estudiante[]> {
  const { data, error } = await supabase.from('inscripcion').select('estudiante(*)').eq('curso_id', cursoId)
  if (error) throw new Error(error.message)
  return data
    .map((f: any) => aEstudiante(f.estudiante))
    .sort((a: Estudiante, b: Estudiante) => a.apellidos.localeCompare(b.apellidos))
}
