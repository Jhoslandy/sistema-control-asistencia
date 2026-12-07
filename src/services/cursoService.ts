import { supabase } from '../lib/supabase'
import type { Curso } from '../models'

export async function listarCursos(): Promise<Curso[]> {
  const { data, error } = await supabase.from('curso').select('*').order('sigla')
  if (error) throw new Error(error.message)
  return data.map((f: any) => ({
    idCurso: f.id_curso,
    sigla: f.sigla,
    nombre: f.nombre,
    porcentajeMinimo: Number(f.porcentaje_minimo),
  }))
}
