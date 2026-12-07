import { supabase } from '../lib/supabase'
import type { Estudiante } from '../models'
import type { DatosEstudiante } from '../logic/validaciones'

export function aEstudiante(f: any): Estudiante {
  return { idEstudiante: f.id_estudiante, codigo: f.codigo, nombres: f.nombres, apellidos: f.apellidos, carrera: f.carrera }
}

export async function listarEstudiantes(): Promise<Estudiante[]> {
  const { data, error } = await supabase.from('estudiante').select('*').order('apellidos')
  if (error) throw new Error(error.message)
  return data.map(aEstudiante)
}

// CU-01: guarda el estudiante y lo inscribe en el curso elegido
export async function registrarEstudiante(d: DatosEstudiante): Promise<void> {
  const { data, error } = await supabase
    .from('estudiante')
    .insert({ codigo: d.codigo.trim(), nombres: d.nombres.trim(), apellidos: d.apellidos.trim(), carrera: d.carrera.trim() })
    .select('id_estudiante')
    .single()
  if (error) {
    throw new Error(error.code === '23505' ? 'Ya existe un estudiante con ese código' : error.message)
  }
  const { error: e2 } = await supabase.from('inscripcion').insert({ estudiante_id: data.id_estudiante, curso_id: d.cursoId })
  if (e2) throw new Error(e2.message)
}
