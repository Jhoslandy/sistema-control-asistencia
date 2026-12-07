// Caja blanca: un test por camino independiente de cada módulo McCabe.
import { describe, expect, it } from 'vitest'
import { ControlAsistencia } from '../src/logic/controlAsistencia'
import type { Estudiante, SesionClase } from '../src/models'

const control = new ControlAsistencia()
const estudiante: Estudiante = { idEstudiante: 1, codigo: '1001', nombres: 'Ana', apellidos: 'Quispe Mamani', carrera: 'Informática' }
const sesion: SesionClase = { idSesion: 10, cursoId: 1, fecha: '2026-11-16', tema: 'Requerimientos' }

describe('registrarAsistencia() – V(G) = 5', () => {
  it('Camino 1: estudiante nulo', () => {
    const r = control.registrarAsistencia(null, sesion, 'Presente', [])
    expect(r).toEqual({ ok: false, mensaje: 'Estudiante no válido', asistencia: null })
  })

  it('Camino 2: sesión nula', () => {
    const r = control.registrarAsistencia(estudiante, null, 'Presente', [])
    expect(r).toEqual({ ok: false, mensaje: 'Sesión no válida', asistencia: null })
  })

  it('Camino 3: estado inválido', () => {
    const r = control.registrarAsistencia(estudiante, sesion, 'Falta', [])
    expect(r).toEqual({ ok: false, mensaje: 'Estado no válido', asistencia: null })
  })

  it('Camino 4: asistencia duplicada', () => {
    const r = control.registrarAsistencia(estudiante, sesion, 'Presente', [1])
    expect(r).toEqual({ ok: false, mensaje: 'La asistencia ya fue registrada en esta sesión', asistencia: null })
  })

  it('Camino 5: registro correcto', () => {
    const r = control.registrarAsistencia(estudiante, sesion, 'Tardanza', [2, 3])
    expect(r.ok).toBe(true)
    expect(r.asistencia).toMatchObject({ estudianteId: 1, sesionId: 10, estado: 'Tardanza' })
    expect(r.asistencia!.fechaHora).not.toBe('')
  })
})

describe('calcularPorcentaje() – V(G) = 4', () => {
  it('Camino 1: sin sesiones registradas', () => {
    expect(control.calcularPorcentaje(0, 0, 80)).toEqual({ porcentaje: 0, cumple: false, mensaje: 'No hay sesiones registradas' })
  })

  it('Camino 2: datos inconsistentes (asistidas > total)', () => {
    expect(control.calcularPorcentaje(5, 4, 80)).toEqual({ porcentaje: 0, cumple: false, mensaje: 'Datos inconsistentes' })
  })

  it('Camino 3: cumple el mínimo', () => {
    expect(control.calcularPorcentaje(4, 5, 80)).toEqual({ porcentaje: 80, cumple: true, mensaje: 'Cumple el mínimo' })
  })

  it('Camino 4: no cumple el mínimo', () => {
    expect(control.calcularPorcentaje(2, 3, 80)).toEqual({ porcentaje: 66.67, cumple: false, mensaje: 'No cumple el mínimo' })
  })

  it('cumpleMinimo() devuelve el campo cumple', () => {
    expect(control.cumpleMinimo(4, 5, 80)).toBe(true)
  })
})
