import { useEffect, useState } from 'react'
import type { Curso, Estudiante, SesionClase, Usuario } from '../models'
import { ControlAsistencia, ESTADOS } from '../logic/controlAsistencia'
import { listarCursosDocente } from '../services/cursoService'
import { obtenerSesiones } from '../services/sesionService'
import { listarInscritos } from '../services/inscripcionService'
import { crearSesion } from '../services/docenteService'
import { guardarAsistencia, obtenerAsistencias } from '../services/asistenciaService'
import { IconoCalendario, IconoCheck, IconoPortapapeles, IconoUsuarios, IconoX } from '../components/Iconos'

const control = new ControlAsistencia()

// RF2 / CU-02 Registrar asistencia (Docente)
function hoy(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Asistencia({ usuario }: { usuario: Usuario }) {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [cursoId, setCursoId] = useState(0)
  const [sesiones, setSesiones] = useState<SesionClase[]>([])
  const [sesionId, setSesionId] = useState(0)
  const [inscritos, setInscritos] = useState<Estudiante[]>([])
  const [registrados, setRegistrados] = useState<Map<number, string>>(new Map())
  const [estados, setEstados] = useState<Record<number, string>>({})
  const [mensajes, setMensajes] = useState<string[]>([])
  const [nueva, setNueva] = useState<{ cursoId: number; fecha: string; tema: string } | null>(null)
  const [errorSesion, setErrorSesion] = useState('')
  const [confirmarPasada, setConfirmarPasada] = useState(false)

  // Solo las materias que dicta el docente
  useEffect(() => {
    listarCursosDocente(usuario.idUsuario).then(setCursos)
  }, [usuario.idUsuario])

  // Escape cierra el modal de fecha pasada (equivale a Cancelar)
  useEffect(() => {
    if (!confirmarPasada) return
    const alPulsar = (e: KeyboardEvent) => { if (e.key === 'Escape') setConfirmarPasada(false) }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [confirmarPasada])

  // Futura: bloquea; pasada: pide confirmación; hoy: guarda directo
  function intentarCrearSesion() {
    if (!nueva) return
    if (nueva.fecha > hoy()) {
      setErrorSesion('No puedes crear una sesión con fecha futura.')
      return
    }
    if (nueva.fecha !== '' && nueva.fecha < hoy()) {
      setErrorSesion('')
      setConfirmarPasada(true)
      return
    }
    guardarSesion()
  }

  async function guardarSesion() {
    setConfirmarPasada(false)
    if (!nueva) return
    const curso = cursos.find((c) => c.idCurso === nueva.cursoId)
    if (!curso) {
      setErrorSesion('Seleccione una materia')
      return
    }
    try {
      const fecha = nueva.fecha ? new Date(nueva.fecha + 'T00:00') : new Date(NaN)
      const s = await crearSesion(curso, fecha, nueva.tema)
      setNueva(null)
      setErrorSesion('')
      await elegirCurso(curso.idCurso)
      await elegirSesion(s.idSesion)
      setMensajes(['Sesión creada; ya puede llamar asistencia'])
    } catch (err) {
      setErrorSesion((err as Error).message)
    }
  }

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
    <section className="pagina">
      <div className="pagina-cabecera">
        <h2>Registrar asistencia</h2>
        <p className="subtitulo">
          Seleccione el curso y la sesión; la fecha y hora se registran automáticamente
          <span className="chip"><IconoCalendario /> Presente · Ausente · Tardanza · Licencia</span>
        </p>
      </div>
      <div className="tarjeta-sca form-grilla">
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
        <button type="button" className="btn-secundario" onClick={() => { setErrorSesion(''); setNueva({ cursoId: cursoId, fecha: hoy(), tema: '' }) }}>
          <IconoCalendario /> Nueva sesión
        </button>
      </div>

      {nueva && (
        <div className="tarjeta-sca form-grilla">
          <label>
            Materia
            <select value={nueva.cursoId} onChange={(e) => setNueva({ ...nueva, cursoId: Number(e.target.value) })}>
              <option value={0}>— Seleccione —</option>
              {cursos.map((c) => (
                <option key={c.idCurso} value={c.idCurso}>{c.sigla} - {c.nombre}</option>
              ))}
            </select>
          </label>
          <label>
            Fecha
            <input type="date" max={hoy()} value={nueva.fecha} onChange={(e) => setNueva({ ...nueva, fecha: e.target.value })} />
          </label>
          <label>
            Tema
            <input value={nueva.tema} onChange={(e) => setNueva({ ...nueva, tema: e.target.value })} />
          </label>
          <div className="acciones">
            <button type="button" className="btn-primario" onClick={intentarCrearSesion}><IconoCheck /> Crear sesión</button>
            <button type="button" className="btn-secundario" onClick={() => setNueva(null)}>Cancelar</button>
          </div>
          {errorSesion && <p className="aviso">{errorSesion}</p>}
        </div>
      )}

      {confirmarPasada && nueva && (
        <div className="modal-fondo" onClick={() => setConfirmarPasada(false)}>
          <div className="modal modal-confirmar" role="dialog" aria-modal="true" aria-labelledby="titulo-pasada" onClick={(e) => e.stopPropagation()}>
            <div className="modal-cabecera">
              <h3 id="titulo-pasada">Sesión con fecha pasada</h3>
              <button type="button" className="modal-cerrar" aria-label="Cerrar" onClick={() => setConfirmarPasada(false)}><IconoX /></button>
            </div>
            <div className="modal-cuerpo">
              <p>
                Estás creando una sesión del {nueva.fecha.split('-').reverse().join('/')}. La asistencia se registrará después de la clase,
                así que el registro y el porcentaje podrían no reflejar con exactitud quién asistió. ¿Deseas continuar?
              </p>
              <div className="confirmar-acciones">
                <button type="button" className="btn-secundario" onClick={() => setConfirmarPasada(false)}>Cancelar</button>
                <button type="button" className="btn-primario btn-advertencia" onClick={guardarSesion}>Sí, crear sesión</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {sesionId > 0 && (
        <>
          <div className="resumen">
            <div className="kpi">
              <span className="kpi-icono azul"><IconoUsuarios /></span>
              <div><small>Inscritos:</small><b>{inscritos.length}</b></div>
            </div>
            <div className="kpi">
              <span className="kpi-icono violeta"><IconoPortapapeles /></span>
              <div><small>Pendientes de registrar:</small><b>{pendientes}</b></div>
            </div>
            <div className="kpi">
              <span className="kpi-icono turquesa"><IconoCheck /></span>
              <div><small>Ya registrados:</small><b>{registrados.size}</b></div>
            </div>
          </div>
          <div className="tabla-sca">
            <table>
              <thead>
                <tr><th>Código</th><th>Estudiante</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {inscritos.map((e) => (
                  <tr key={e.idEstudiante}>
                    <td>{e.codigo}</td>
                    <td>
                      <span className="celda-persona">
                        <span className="avatar">{e.apellidos.charAt(0)}{e.nombres.charAt(0)}</span>
                        {e.apellidos} {e.nombres}
                      </span>
                    </td>
                    <td>
                      {registrados.has(e.idEstudiante) ? (
                        <span className={'pildora ' + registrados.get(e.idEstudiante)}><IconoCheck />{registrados.get(e.idEstudiante)}</span>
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
          </div>
          <div className="acciones">
            <button className="btn-primario" onClick={guardar} disabled={pendientes === 0}>
              <IconoPortapapeles />
              {pendientes === 0 ? 'Sesión completa' : `Guardar asistencia (${pendientes})`}
            </button>
          </div>
        </>
      )}
      {mensajes.map((m) => (
        <p key={m} className={m.startsWith('Asistencia registrada') || m.startsWith('Sesión creada') ? 'aviso exito' : 'aviso'}>{m}</p>
      ))}
    </section>
  )
}
