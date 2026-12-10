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

export type EstudianteConMaterias = Estudiante & { materias: string[] }

// Lista del Administrador con las materias en que está inscrito cada estudiante
export async function listarEstudiantesConMaterias(): Promise<EstudianteConMaterias[]> {
  const { data, error } = await supabase.from('estudiante').select('*, inscripcion(curso(sigla))').order('apellidos')
  if (error) throw new Error(error.message)
  return data.map((f: any) => ({
    ...aEstudiante(f),
    materias: (f.inscripcion ?? []).map((i: any) => i.curso?.sigla).filter(Boolean).sort(),
  }))
}

// CU-01: si el código no existe crea el estudiante; en ambos casos lo inscribe en el curso elegido (N:M)
export async function registrarEstudiante(d: DatosEstudiante): Promise<'nuevo' | 'inscrito'> {
  const codigo = d.codigo.trim()
  const { data: existente, error: e0 } = await supabase
    .from('estudiante')
    .select('id_estudiante')
    .eq('codigo', codigo)
    .maybeSingle()
  if (e0) throw new Error(e0.message)
  let id = existente?.id_estudiante as number | undefined
  const resultado = id ? 'inscrito' : 'nuevo'
  if (!id) {
    const { data, error } = await supabase
      .from('estudiante')
      .insert({ codigo, nombres: d.nombres.trim(), apellidos: d.apellidos.trim(), carrera: d.carrera.trim() })
      .select('id_estudiante')
      .single()
    if (error) {
      throw new Error(error.code === '23505' ? 'Ya existe un estudiante con ese código' : error.message)
    }
    id = data.id_estudiante
  }
  const { error: e2 } = await supabase.from('inscripcion').insert({ estudiante_id: id, curso_id: d.cursoId })
  if (e2) {
    throw new Error(e2.code === '23505' ? 'El estudiante ya está inscrito en esta materia' : e2.message)
  }
  return resultado
}
