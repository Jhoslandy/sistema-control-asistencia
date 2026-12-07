import { useEffect, useState } from 'react'
import type { Curso, Estudiante, SesionClase } from '../models'
import { ControlAsistencia, ESTADOS } from '../logic/controlAsistencia'
import { listarCursos } from '../services/cursoService'
import { obtenerSesiones } from '../services/sesionService'
import { listarInscritos } from '../services/inscripcionService'
import { guardarAsistencia, obtenerAsistencias } from '../services/asistenciaService'

const control = new ControlAsistencia()

// RF2 / CU-02 Registrar asistencia (Docente)
export default function Asistencia() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [cursoId, setCursoId] = useState(0)
  const [sesiones, setSesiones] = useState<SesionClase[]>([])
  const [sesionId, setSesionId] = useState(0)
  const [inscritos, setInscritos] = useState<Estudiante[]>([])
  const [registrados, setRegistrados] = useState<Map<number, string>>(new Map())
  const [estados, setEstados] = useState<Record<number, string>>({})
  const [mensajes, setMensajes] = useState<string[]>([])

  useEffect(() => {
    listarCursos().then(setCursos)
  }, [])

  async function elegirCurso(id: number) {
    setCursoId(id)
    setSesionId(0)
    setMensajes([])
    setSesiones(id ? await obtenerSesiones(id) : [])
    setInscritos(id ? await listarInscritos(id) : [])
  }

  async function elegirSesion(id: number) {
    setSesionId(id)
    setMensajes([])
    setEstados({})
    setRegistrados(id ? await obtenerAsistencias(id) : new Map())
  }

  async function guardar() {
    const sesion = sesiones.find((s) => s.idSesion === sesionId) ?? null
    const ids = [...registrados.keys()]
    const msgs: string[] = []
    for (const est of inscritos) {
      if (registrados.has(est.idEstudiante)) continue
      const r = control.registrarAsistencia(est, sesion, estados[est.idEstudiante] ?? 'Presente', ids)
      if (!r.ok || !r.asistencia) {
        msgs.push(`${est.apellidos}: ${r.mensaje}`)
        continue
      }
      try {
        await guardarAsistencia(r.asistencia)
        ids.push(est.idEstudiante)
      } catch (err) {
        msgs.push(`${est.apellidos}: ${(err as Error).message}`)
      }
    }
    setRegistrados(await obtenerAsistencias(sesionId))
    setMensajes(msgs.length ? msgs : ['Asistencia registrada correctamente'])
  }

  const pendientes = inscritos.filter((e) => !registrados.has(e.idEstudiante)).length

  return (
    <section>
      <h2>Registrar asistencia</h2>
      <div className="tarjeta grilla">
        <label>
          Curso
          <select value={cursoId} onChange={(e) => elegirCurso(Number(e.target.value))}>
            <option value={0}>— Seleccione —</option>
            {cursos.map((c) => (
              <option key={c.idCurso} value={c.idCurso}>{c.sigla} - {c.nombre}</option>
            ))}
          </select>
        </label>
        <label>
          Sesión
          <select value={sesionId} onChange={(e) => elegirSesion(Number(e.target.value))} disabled={!cursoId}>
            <option value={0}>— Seleccione —</option>
            {sesiones.map((s) => (
              <option key={s.idSesion} value={s.idSesion}>{s.fecha} - {s.tema}</option>
            ))}
          </select>
        </label>
      </div>

      {sesionId > 0 && (
        <>
          <table>
            <thead>
              <tr><th>Código</th><th>Estudiante</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {inscritos.map((e) => (
                <tr key={e.idEstudiante}>
                  <td>{e.codigo}</td>
                  <td>{e.apellidos} {e.nombres}</td>
                  <td>
                    {registrados.has(e.idEstudiante) ? (
                      <span className={'estado ' + registrados.get(e.idEstudiante)}>{registrados.get(e.idEstudiante)} ✓</span>
                    ) : (
                      <select
                        value={estados[e.idEstudiante] ?? 'Presente'}
                        onChange={(ev) => setEstados({ ...estados, [e.idEstudiante]: ev.target.value })}
                      >
                        {ESTADOS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={guardar} disabled={pendientes === 0}>
            {pendientes === 0 ? 'Sesión completa' : `Guardar asistencia (${pendientes})`}
          </button>
        </>
      )}
      {mensajes.map((m) => (
        <p key={m} className={m.startsWith('Asistencia registrada') ? 'exito' : 'error'}>{m}</p>
      ))}
    </section>
  )
}
