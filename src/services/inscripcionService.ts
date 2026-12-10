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

// Estudiantes inscritos en cualquiera de los cursos dados (sin repetir)
export async function listarEstudiantesDeCursos(cursoIds: number[]): Promise<Estudiante[]> {
  if (cursoIds.length === 0) return []
  const { data, error } = await supabase.from('inscripcion').select('estudiante(*)').in('curso_id', cursoIds)
  if (error) throw new Error(error.message)
  const unicos = new Map<number, Estudiante>()
  for (const f of data as any[]) {
    const e = aEstudiante(f.estudiante)
    unicos.set(e.idEstudiante, e)
  }
  return [...unicos.values()].sort((a, b) => a.apellidos.localeCompare(b.apellidos))
}
