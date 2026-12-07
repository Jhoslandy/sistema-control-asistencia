// ControlAsistencia: lógica de negocio pura (sin Supabase), evaluada con McCabe.
import type { Asistencia, EstadoAsistencia, Estudiante, SesionClase } from '../models'

export const ESTADOS = ['Presente', 'Ausente', 'Tardanza', 'Licencia']

export interface ResultadoRegistro {
  ok: boolean
  mensaje: string
  asistencia: Asistencia | null
}

export interface ResultadoPorcentaje {
  porcentaje: number
  cumple: boolean
  mensaje: string
}

export class ControlAsistencia {
  // Módulo McCabe 1 – V(G) = 5
  registrarAsistencia(
    estudiante: Estudiante | null,
    sesion: SesionClase | null,
    estado: string,
    idsYaRegistrados: number[],
  ): ResultadoRegistro {
    let resultado: ResultadoRegistro
    if (estudiante == null) {
      // D1
      resultado = { ok: false, mensaje: 'Estudiante no válido', asistencia: null }
    } else if (sesion == null) {
      // D2
      resultado = { ok: false, mensaje: 'Sesión no válida', asistencia: null }
    } else if (ESTADOS.indexOf(estado) == -1) {
      // D3
      resultado = { ok: false, mensaje: 'Estado no válido', asistencia: null }
    } else if (idsYaRegistrados.indexOf(estudiante.idEstudiante) != -1) {
      // D4
      resultado = { ok: false, mensaje: 'La asistencia ya fue registrada en esta sesión', asistencia: null }
    } else {
      resultado = {
        ok: true,
        mensaje: 'Asistencia registrada',
        asistencia: {
          estudianteId: estudiante.idEstudiante,
          sesionId: sesion.idSesion,
          estado: estado as EstadoAsistencia,
          fechaHora: new Date().toISOString(),
        },
      }
    }
    return resultado
  }

  // Módulo McCabe 2 – V(G) = 4
  calcularPorcentaje(asistidas: number, totalSesiones: number, porcentajeMinimo: number): ResultadoPorcentaje {
    let resultado: ResultadoPorcentaje
    if (totalSesiones == 0) {
      // D1
      resultado = { porcentaje: 0, cumple: false, mensaje: 'No hay sesiones registradas' }
    } else if (asistidas > totalSesiones) {
      // D2
      resultado = { porcentaje: 0, cumple: false, mensaje: 'Datos inconsistentes' }
    } else {
      const porcentaje = Math.round(((asistidas * 100) / totalSesiones) * 100) / 100
      if (porcentaje >= porcentajeMinimo) {
        // D3
        resultado = { porcentaje: porcentaje, cumple: true, mensaje: 'Cumple el mínimo' }
      } else {
        resultado = { porcentaje: porcentaje, cumple: false, mensaje: 'No cumple el mínimo' }
      }
    }
    return resultado
  }

  cumpleMinimo(asistidas: number, totalSesiones: number, porcentajeMinimo: number): boolean {
    return this.calcularPorcentaje(asistidas, totalSesiones, porcentajeMinimo).cumple
  }
}
