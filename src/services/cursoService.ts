import { supabase } from '../lib/supabase'
import type { Curso } from '../models'

function aCurso(f: any): Curso {
  return {
    idCurso: f.id_curso,
    sigla: f.sigla,
    nombre: f.nombre,
    porcentajeMinimo: Number(f.porcentaje_minimo),
    docenteId: f.docente_id,
  }
}

export async function listarCursos(): Promise<Curso[]> {
  const { data, error } = await supabase.from('curso').select('*').order('sigla')
  if (error) throw new Error(error.message)
  return data.map(aCurso)
}

// Docente dicta Curso: solo las materias del docente que inició sesión
export async function listarCursosDocente(docenteId: number): Promise<Curso[]> {
  const { data, error } = await supabase.from('curso').select('*').eq('docente_id', docenteId).order('sigla')
  if (error) throw new Error(error.message)
  return data.map(aCurso)
}

// CU-05: validación de la materia antes de guardarla
export function validarCurso(c: Curso, siglasExistentes: string[]): string[] {
  const errores: string[] = []
  const sigla = c.sigla.trim().toUpperCase()
  if (sigla === '' || c.nombre.trim() === '' || !(c.docenteId > 0) || Number.isNaN(c.porcentajeMinimo)) {
    errores.push('Todos los campos son obligatorios')
  }
  if (c.porcentajeMinimo < 0 || c.porcentajeMinimo > 100) {
    errores.push('El porcentaje mínimo debe estar entre 0 y 100')
  }
  if (sigla !== '' && siglasExistentes.map((s) => s.toUpperCase()).includes(sigla)) {
    errores.push('Ya existe una materia con esa sigla')
  }
  return errores
}

// Administrador.registrarCurso(c: Curso)
export async function registrarCurso(c: Curso): Promise<void> {
  const { error } = await supabase.from('curso').insert({
    sigla: c.sigla.trim().toUpperCase(),
    nombre: c.nombre.trim(),
    porcentaje_minimo: c.porcentajeMinimo,
    docente_id: c.docenteId,
  })
  if (error) {
    throw new Error(error.code === '23505' ? 'Ya existe una materia con esa sigla' : error.message)
  }
}

// Docente dicta Curso (1:N): cambia el docente asignado
export async function cambiarDocente(cursoId: number, docenteId: number): Promise<void> {
  const { error } = await supabase.from('curso').update({ docente_id: docenteId }).eq('id_curso', cursoId)
  if (error) throw new Error(error.message)
}
