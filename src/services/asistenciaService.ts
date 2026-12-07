import { supabase } from '../lib/supabase'
import type { Asistencia } from '../models'

export interface FilaHistorial {
  fecha: string
  tema: string
  estudiante: string
  estado: string
  fechaHora: string
}

// SesionClase.obtenerAsistencias(): estado ya registrado por estudiante
export async function obtenerAsistencias(sesionId: number): Promise<Map<number, string>> {
  const { data, error } = await supabase.from('asistencia').select('estudiante_id, estado').eq('sesion_id', sesionId)
  if (error) throw new Error(error.message)
  return new Map(data.map((f: any) => [f.estudiante_id, f.estado]))
}

export async function guardarAsistencia(a: Asistencia): Promise<void> {
  const { error } = await supabase
    .from('asistencia')
    .insert({ estudiante_id: a.estudianteId, sesion_id: a.sesionId, estado: a.estado, fecha_hora: a.fechaHora })
  if (error) {
    throw new Error(error.code === '23505' ? 'La asistencia ya fue registrada en esta sesión' : error.message)
  }
}

// CU-03: historial por estudiante o por curso, con rango de fechas opcional
export async function consultarHistorial(filtro: {
  estudianteId?: number
  cursoId?: number
  desde: string
  hasta: string
}): Promise<FilaHistorial[]> {
  let q = supabase
    .from('asistencia')
    .select('estado, fecha_hora, estudiante(codigo, nombres, apellidos), sesion_clase!inner(fecha, tema, curso_id)')
  if (filtro.estudianteId) q = q.eq('estudiante_id', filtro.estudianteId)
  if (filtro.cursoId) q = q.eq('sesion_clase.curso_id', filtro.cursoId)
  if (filtro.desde) q = q.gte('sesion_clase.fecha', filtro.desde)
  if (filtro.hasta) q = q.lte('sesion_clase.fecha', filtro.hasta)
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return data
    .map((f: any) => ({
      fecha: f.sesion_clase.fecha,
      tema: f.sesion_clase.tema,
      estudiante: `${f.estudiante.codigo} - ${f.estudiante.apellidos} ${f.estudiante.nombres}`,
      estado: f.estado,
      fechaHora: new Date(f.fecha_hora).toLocaleString('es-BO'),
    }))
    .sort((a: FilaHistorial, b: FilaHistorial) => a.fecha.localeCompare(b.fecha) || a.estudiante.localeCompare(b.estudiante))
}

// CU-04: asistidas = Presente + Tardanza, por estudiante, en las sesiones del curso
export async function contarAsistidas(cursoId: number): Promise<Map<number, number>> {
  const { data, error } = await supabase
    .from('asistencia')
    .select('estudiante_id, sesion_clase!inner(curso_id)')
    .eq('sesion_clase.curso_id', cursoId)
    .in('estado', ['Presente', 'Tardanza'])
  if (error) throw new Error(error.message)
  const conteo = new Map<number, number>()
  for (const f of data as any[]) {
    conteo.set(f.estudiante_id, (conteo.get(f.estudiante_id) ?? 0) + 1)
  }
  return conteo
}
