// CU-05 Validar datos (REQ-NF01): Estudiante.validarDatos() y Asistencia.esValida()
import { ESTADOS } from './controlAsistencia'

export interface DatosEstudiante {
  codigo: string
  nombres: string
  apellidos: string
  carrera: string
  cursoId: number
}

const SOLO_DIGITOS = /^[0-9]+$/
const FORMATO_CODIGO = /^[0-9]{4,9}$/
const FORMATO_TEXTO = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{2,80}$/

// Devuelve la lista de errores; vacía = datos válidos
export function validarDatos(datos: DatosEstudiante, codigosExistentes: string[]): string[] {
  const errores: string[] = []
  const codigo = datos.codigo.trim()
  if (codigo === '' || datos.nombres.trim() === '' || datos.apellidos.trim() === '' || datos.carrera.trim() === '') {
    errores.push('Todos los campos son obligatorios')
  }
  if (codigo !== '' && !SOLO_DIGITOS.test(codigo)) {
    errores.push('El CI solo admite números')
  } else if (codigo !== '' && !FORMATO_CODIGO.test(codigo)) {
    errores.push('El CI debe tener entre 4 y 9 dígitos')
  }
  if (datos.nombres.trim() !== '' && !FORMATO_TEXTO.test(datos.nombres.trim())) {
    errores.push('Nombres solo admite letras y espacios (2 a 80)')
  }
  if (datos.apellidos.trim() !== '' && !FORMATO_TEXTO.test(datos.apellidos.trim())) {
    errores.push('Apellidos solo admite letras y espacios (2 a 80)')
  }
  if (datos.carrera.trim() !== '' && !FORMATO_TEXTO.test(datos.carrera.trim())) {
    errores.push('Carrera solo admite letras y espacios (2 a 80)')
  }
  if (!(datos.cursoId > 0)) {
    errores.push('Debe seleccionar un curso')
  }
  if (codigosExistentes.includes(codigo)) {
    errores.push('Ya existe un estudiante con ese código')
  }
  return errores
}

export function esValida(estado: string): boolean {
  return ESTADOS.includes(estado)
}

// Rango de fechas del historial (formato AAAA-MM-DD; vacío = sin límite)
export function validarRango(desde: string, hasta: string): string {
  if (desde !== '' && hasta !== '' && desde > hasta) {
    return 'La fecha "desde" no puede ser mayor que "hasta"'
  }
  return ''
}
