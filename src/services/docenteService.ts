import { supabase } from '../lib/supabase'
import type { Curso, SesionClase } from '../models'

function aTextoFecha(fecha: Date): string {
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${m}-${d}`
}

// Docente.crearSesion(c: Curso, fecha: Date): crea una sesión de clase de su materia
export async function crearSesion(c: Curso, fecha: Date, tema: string): Promise<SesionClase> {
  if (!fecha || Number.isNaN(fecha.getTime())) throw new Error('La fecha es obligatoria')
  if (tema.trim() === '') throw new Error('El tema es obligatorio')
  const dia = aTextoFecha(fecha)
  // Solo la fecha, en hora local (Bolivia)
  if (dia > aTextoFecha(new Date())) throw new Error('No puedes crear una sesión con fecha futura.')
  const { data: existe, error: e1 } = await supabase
    .from('sesion_clase')
    .select('id_sesion')
    .eq('curso_id', c.idCurso)
    .eq('fecha', dia)
    .limit(1)
  if (e1) throw new Error(e1.message)
  if (existe.length > 0) throw new Error('Ya existe una sesión de esta materia en esa fecha')
  const { data, error } = await supabase
    .from('sesion_clase')
    .insert({ curso_id: c.idCurso, fecha: dia, tema: tema.trim() })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return { idSesion: data.id_sesion, cursoId: data.curso_id, fecha: data.fecha, tema: data.tema }
}
