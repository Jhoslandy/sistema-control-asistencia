import { useEffect, useState } from 'react'
import type { Curso, Estudiante } from '../models'
import { ControlAsistencia, type ResultadoPorcentaje } from '../logic/controlAsistencia'
import { listarCursos } from '../services/cursoService'
import { obtenerSesiones } from '../services/sesionService'
import { listarInscritos } from '../services/inscripcionService'
import { contarAsistidas } from '../services/asistenciaService'

const control = new ControlAsistencia()

interface Fila {
  estudiante: Estudiante
  asistidas: number
  resultado: ResultadoPorcentaje
}

// RF4 / CU-04 Calcular porcentaje de asistencia (Docente)
export default function Porcentaje() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [curso, setCurso] = useState<Curso | null>(null)
  const [total, setTotal] = useState(0)
  const [filas, setFilas] = useState<Fila[]>([])

  useEffect(() => {
    listarCursos().then(setCursos)
  }, [])

  async function elegirCurso(id: number) {
    const c = cursos.find((x) => x.idCurso === id) ?? null
    setCurso(c)
    setFilas([])
    if (!c) return
    const [sesiones, inscritos, asistidas] = await Promise.all([
      obtenerSesiones(c.idCurso),
      listarInscritos(c.idCurso),
      contarAsistidas(c.idCurso),
    ])
    setTotal(sesiones.length)
    setFilas(
      inscritos.map((e) => {
        const n = asistidas.get(e.idEstudiante) ?? 0
        return { estudiante: e, asistidas: n, resultado: control.calcularPorcentaje(n, sesiones.length, c.porcentajeMinimo) }
      }),
    )
  }

  return (
    <section>
      <h2>Porcentaje de asistencia</h2>
      <div className="tarjeta grilla">
        <label>
          Curso
          <select value={curso?.idCurso ?? 0} onChange={(e) => elegirCurso(Number(e.target.value))}>
            <option value={0}>— Seleccione —</option>
            {cursos.map((c) => (
              <option key={c.idCurso} value={c.idCurso}>{c.sigla} - {c.nombre}</option>
            ))}
          </select>
        </label>
      </div>
      {curso && (
        <p>
          Sesiones registradas: <b>{total}</b> · Mínimo requerido: <b>{curso.porcentajeMinimo} %</b>
        </p>
      )}
      {curso && total === 0 && <p className="error">No hay sesiones registradas</p>}
      {curso && total > 0 && (
        <table>
          <thead>
            <tr><th>Código</th><th>Estudiante</th><th>Asistidas</th><th>Porcentaje</th><th>Resultado</th></tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.estudiante.idEstudiante}>
                <td>{f.estudiante.codigo}</td>
                <td>{f.estudiante.apellidos} {f.estudiante.nombres}</td>
                <td>{f.asistidas} / {total}</td>
                <td>{f.resultado.porcentaje} %</td>
                <td><span className={f.resultado.cumple ? 'exito' : 'error'}>{f.resultado.mensaje}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
