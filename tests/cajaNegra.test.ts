// Caja negra: CP-01..CP-05 con clases de equivalencia (CE) y valores límite (VL).
import { describe, expect, it } from 'vitest'
import { ControlAsistencia } from '../src/logic/controlAsistencia'
import { esValida, validarDatos, validarRango, type DatosEstudiante } from '../src/logic/validaciones'
import type { Estudiante, SesionClase } from '../src/models'

const control = new ControlAsistencia()
const valido: DatosEstudiante = { codigo: '1006', nombres: 'Fernando', apellidos: 'Mamani Cruz', carrera: 'Informática', cursoId: 1 }
const existentes = ['1001', '1002', '1003', '1004', '1005']
const con = (cambios: Partial<DatosEstudiante>) => ({ ...valido, ...cambios })

describe('CP-01 Registrar estudiante (REQ-F01)', () => {
  it('CE1 válida: todos los datos correctos y código nuevo', () => {
    expect(validarDatos(valido, existentes)).toEqual([])
  })
  it('CE2 inválida: campo obligatorio vacío (nombres)', () => {
    expect(validarDatos(con({ nombres: '' }), existentes)).toContain('Todos los campos son obligatorios')
  })
  it('CE3 inválida: campo solo con espacios (carrera)', () => {
    expect(validarDatos(con({ carrera: '   ' }), existentes)).toContain('Todos los campos son obligatorios')
  })
  it('CE4 inválida: código ya registrado (1001)', () => {
    expect(validarDatos(con({ codigo: '1001' }), existentes)).toContain('Ya existe un estudiante con ese código')
  })
  it('CE5 inválida: sin curso seleccionado', () => {
    expect(validarDatos(con({ cursoId: 0 }), existentes)).toContain('Debe seleccionar un curso')
  })
  // CI: solo dígitos, longitud A = 4, B = 9
  it.each([
    ['A-1 = 3 dígitos', '123', false],
    ['A = 4 dígitos', '1234', true],
    ['B = 9 dígitos', '123456789', true],
    ['B+1 = 10 dígitos', '1234567890', false],
  ])('VL CI %s', (_n, codigo, esperado) => {
    expect(validarDatos(con({ codigo }), existentes).length === 0).toBe(esperado)
  })
  it('VL CI de 3 y 10 dígitos → mensaje de longitud', () => {
    expect(validarDatos(con({ codigo: '123' }), existentes)).toContain('El CI debe tener entre 4 y 9 dígitos')
    expect(validarDatos(con({ codigo: '1234567890' }), existentes)).toContain('El CI debe tener entre 4 y 9 dígitos')
  })
  it('CE6 inválida: CI con letras', () => {
    expect(validarDatos(con({ codigo: '12A45' }), existentes)).toContain('El CI solo admite números')
  })
  it('CE7 inválida: CI vacío', () => {
    expect(validarDatos(con({ codigo: '' }), existentes)).toContain('Todos los campos son obligatorios')
  })
})

describe('CP-02 Registrar asistencia (REQ-F02)', () => {
  const est: Estudiante = { idEstudiante: 1, codigo: '1001', nombres: 'Ana', apellidos: 'Quispe Mamani', carrera: 'Informática' }
  const ses: SesionClase = { idSesion: 1, cursoId: 1, fecha: '2026-11-16', tema: 'Requerimientos y casos de uso' }

  it.each(['Presente', 'Ausente', 'Tardanza', 'Licencia'])('CE1 válida: estado %s se registra', (estado) => {
    const r = control.registrarAsistencia(est, ses, estado, [])
    expect(r.ok).toBe(true)
    expect(r.asistencia!.estado).toBe(estado)
  })
  it('CE1 válida: fecha y hora se asignan automáticamente', () => {
    const antes = Date.now()
    const r = control.registrarAsistencia(est, ses, 'Presente', [])
    const t = new Date(r.asistencia!.fechaHora).getTime()
    expect(t).toBeGreaterThanOrEqual(antes)
    expect(t).toBeLessThanOrEqual(Date.now())
  })
  it.each(['Falta', '', 'presente'])('CE2 inválida: estado "%s" no permitido', (estado) => {
    expect(control.registrarAsistencia(est, ses, estado, []).mensaje).toBe('Estado no válido')
  })
  it('CE3 inválida: mismo estudiante y misma sesión (duplicado)', () => {
    expect(control.registrarAsistencia(est, ses, 'Presente', [1]).mensaje).toBe('La asistencia ya fue registrada en esta sesión')
  })
  it('CE4 inválida: sin sesión seleccionada', () => {
    expect(control.registrarAsistencia(est, null, 'Presente', []).mensaje).toBe('Sesión no válida')
  })
})

describe('CP-03 Consultar historial (REQ-F03)', () => {
  it('CE1 válida: rango correcto (desde < hasta)', () => {
    expect(validarRango('2026-11-16', '2026-11-30')).toBe('')
  })
  it('CE2 válida: sin fechas (todo el historial)', () => {
    expect(validarRango('', '')).toBe('')
  })
  it('CE3 válida: solo una de las fechas', () => {
    expect(validarRango('2026-11-23', '')).toBe('')
  })
  // Límite: hasta = desde
  it('VL hasta = desde - 1 día → inválido', () => {
    expect(validarRango('2026-11-23', '2026-11-22')).not.toBe('')
  })
  it('VL hasta = desde → válido (un solo día)', () => {
    expect(validarRango('2026-11-23', '2026-11-23')).toBe('')
  })
  it('VL hasta = desde + 1 día → válido', () => {
    expect(validarRango('2026-11-23', '2026-11-24')).toBe('')
  })
})

describe('CP-04 Calcular porcentaje (REQ-F04)', () => {
  const MIN = 80
  it.each([
    ['0 % (0 de 100)', 0, 100, 0, false],
    ['mínimo-1 = 79 %', 79, 100, 79, false],
    ['mínimo = 80 %', 80, 100, 80, true],
    ['mínimo+1 = 81 %', 81, 100, 81, true],
    ['100 % (100 de 100)', 100, 100, 100, true],
    ['redondeo 2 de 3 = 66.67 %', 2, 3, 66.67, false],
  ])('VL %s', (_n, asistidas, total, porcentaje, cumple) => {
    const r = control.calcularPorcentaje(asistidas, total, MIN)
    expect(r.porcentaje).toBe(porcentaje)
    expect(r.cumple).toBe(cumple)
  })
  it('CE inválida: sin sesiones registradas → mensaje, no calcula', () => {
    expect(control.calcularPorcentaje(0, 0, MIN)).toEqual({ porcentaje: 0, cumple: false, mensaje: 'No hay sesiones registradas' })
  })
  it('CE inválida: asistidas > total (101 de 100)', () => {
    expect(control.calcularPorcentaje(101, 100, MIN).mensaje).toBe('Datos inconsistentes')
  })
  it('cumpleMinimo() coincide con calcularPorcentaje().cumple', () => {
    expect(control.cumpleMinimo(80, 100, MIN)).toBe(true)
    expect(control.cumpleMinimo(79, 100, MIN)).toBe(false)
  })
})

describe('CP-05 Validar datos / integridad (REQ-NF01)', () => {
  it('CE1 inválida: nombres con números', () => {
    expect(validarDatos(con({ nombres: 'Ana2' }), existentes)).toContain('Nombres solo admite letras y espacios (2 a 80)')
  })
  it('CE2 inválida: apellidos con símbolos', () => {
    expect(validarDatos(con({ apellidos: 'Quispe@' }), existentes)).toContain('Apellidos solo admite letras y espacios (2 a 80)')
  })
  it('CE3 inválida: carrera de 1 letra (A-1 de 2)', () => {
    expect(validarDatos(con({ carrera: 'I' }), existentes)).toContain('Carrera solo admite letras y espacios (2 a 80)')
  })
  it('CE4 inválida: código con caracteres no permitidos', () => {
    expect(validarDatos(con({ codigo: '10#6' }), existentes)).toContain('El CI solo admite números')
  })
  it('CE5 válida: nombres con tildes y ñ', () => {
    expect(validarDatos(con({ nombres: 'José Ñandú' }), existentes)).toEqual([])
  })
  it.each([
    ['Presente', true],
    ['Licencia', true],
    ['Falta', false],
  ])('esValida("%s") = %s', (estado, esperado) => {
    expect(esValida(estado)).toBe(esperado)
  })
})
