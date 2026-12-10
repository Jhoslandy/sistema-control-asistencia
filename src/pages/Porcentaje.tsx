import { useEffect, useState } from 'react'
import type { Curso, Estudiante, Usuario } from '../models'
import { ControlAsistencia, type ResultadoPorcentaje } from '../logic/controlAsistencia'
import { listarCursosDocente } from '../services/cursoService'
import { obtenerSesiones } from '../services/sesionService'
import { listarInscritos } from '../services/inscripcionService'
import { contarAsistidas } from '../services/asistenciaService'
import { IconoCalendario, IconoCheck, IconoDiana, IconoUsuarios, IconoX } from '../components/Iconos'

const control = new ControlAsistencia()

interface Fila {
  estudiante: Estudiante
  asistidas: number
  resultado: ResultadoPorcentaje
}

// RF4 / CU-04 Calcular porcentaje de asistencia (Docente)
export default function Porcentaje({ usuario }: { usuario: Usuario }) {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [curso, setCurso] = useState<Curso | null>(null)
  const [total, setTotal] = useState(0)
  const [filas, setFilas] = useState<Fila[]>([])

  useEffect(() => {
    listarCursosDocente(usuario.idUsuario).then(setCursos)
  }, [usuario.idUsuario])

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
    <section className="pagina">
      <div className="pagina-cabecera">
        <h2>Porcentaje de asistencia</h2>
        <p className="subtitulo">
          Resumen de asistencia por curso y estudiante
          <span className="chip"><IconoCalendario /> Periodo académico actual</span>
        </p>
      </div>

      <div className="tarjeta-sca">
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
        <div className="resumen">
          <div className="kpi">
            <span className="kpi-icono azul"><IconoCalendario /></span>
            <div><small>Sesiones registradas:</small><b>{total}</b></div>
          </div>
          <div className="kpi">
            <span className="kpi-icono violeta"><IconoDiana /></span>
            <div><small>Mínimo requerido:</small><b>{curso.porcentajeMinimo} %</b></div>
          </div>
          <div className="kpi">
            <span className="kpi-icono turquesa"><IconoUsuarios /></span>
            <div><small>Total alumnos:</small><b>{filas.length}</b></div>
          </div>
        </div>
      )}

      {curso && total === 0 && <p className="aviso">No hay sesiones registradas</p>}

      {curso && total > 0 && (
        <div className="tabla-sca">
          <table>
            <thead>
              <tr><th>Código</th><th>Estudiante</th><th>Asistidas</th><th>Porcentaje</th><th>Resultado</th></tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.estudiante.idEstudiante}>
                  <td>{f.estudiante.codigo}</td>
                  <td>
                    <span className="celda-persona">
                      <span className="avatar">{f.estudiante.apellidos.charAt(0)}{f.estudiante.nombres.charAt(0)}</span>
                      {f.estudiante.apellidos} {f.estudiante.nombres}
                    </span>
                  </td>
                  <td>{f.asistidas} / {total}</td>
                  <td>
                    <span className="celda-porcentaje">
                      <span className="valor">{f.resultado.porcentaje} %</span>
                      <span className="barra">
                        <span className={f.resultado.cumple ? 'cumple' : 'no-cumple'} style={{ width: `${f.resultado.porcentaje}%` }} />
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className={`pildora ${f.resultado.cumple ? 'cumple' : 'no-cumple'}`}>
                      {f.resultado.cumple ? <IconoCheck /> : <IconoX />}
                      {f.resultado.mensaje}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
