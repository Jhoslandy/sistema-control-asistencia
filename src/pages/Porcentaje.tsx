import { useEffect, useState } from 'react'
import type { Curso, Estudiante, Usuario } from '../models'
import { ControlAsistencia, type ResultadoPorcentaje } from '../logic/controlAsistencia'
import { listarCursosDocente } from '../services/cursoService'
import { obtenerSesiones } from '../services/sesionService'
import { listarInscritos } from '../services/inscripcionService'
import { contarAsistidas, listarLicencias, validarLicencia, type LicenciaPendiente } from '../services/asistenciaService'
import { IconoCalendario, IconoCheck, IconoDiana, IconoPortapapeles, IconoReloj, IconoUsuarios, IconoX } from '../components/Iconos'

const control = new ControlAsistencia()

interface Fila {
  estudiante: Estudiante
  asistidas: number
  resultado: ResultadoPorcentaje
  licencias: LicenciaPendiente[]
}

// RF4 / CU-04 Calcular porcentaje de asistencia (Docente)
export default function Porcentaje({ usuario }: { usuario: Usuario }) {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [curso, setCurso] = useState<Curso | null>(null)
  const [total, setTotal] = useState(0)
  const [filas, setFilas] = useState<Fila[]>([])
  const [modalId, setModalId] = useState<number | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [errorModal, setErrorModal] = useState('')
  const filaModal = filas.find((f) => f.estudiante.idEstudiante === modalId) ?? null

  // Cerrar el modal con Escape
  useEffect(() => {
    if (modalId === null) return
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrarModal()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [modalId])

  function cerrarModal() {
    setModalId(null)
    setErrorModal('')
  }

  // Comprobada → Presente (suma una asistida); no comprobada → Ausente
  async function resolverLicencia(fila: Fila, lic: LicenciaPendiente, nuevoEstado: 'Presente' | 'Ausente') {
    if (!curso) return
    setGuardando(true)
    setErrorModal('')
    try {
      await validarLicencia(lic.idAsistencia, nuevoEstado)
      const asistidas = fila.asistidas + (nuevoEstado === 'Presente' ? 1 : 0)
      const licencias = fila.licencias.filter((l) => l.idAsistencia !== lic.idAsistencia)
      const actualizada: Fila = {
        ...fila,
        asistidas,
        licencias,
        resultado: control.calcularPorcentaje(asistidas, total, curso.porcentajeMinimo),
      }
      setFilas((prev) => prev.map((f) => (f.estudiante.idEstudiante === fila.estudiante.idEstudiante ? actualizada : f)))
      if (licencias.length === 0) cerrarModal()
    } catch (err) {
      setErrorModal((err as Error).message)
    } finally {
      setGuardando(false)
    }
  }

  useEffect(() => {
    listarCursosDocente(usuario.idUsuario).then(setCursos)
  }, [usuario.idUsuario])

  async function elegirCurso(id: number) {
    const c = cursos.find((x) => x.idCurso === id) ?? null
    setCurso(c)
    setFilas([])
    cerrarModal()
    if (!c) return
    const [sesiones, inscritos, asistidas, licencias] = await Promise.all([
      obtenerSesiones(c.idCurso),
      listarInscritos(c.idCurso),
      contarAsistidas(c.idCurso),
      listarLicencias(c.idCurso),
    ])
    setTotal(sesiones.length)
    setFilas(
      inscritos.map((e) => {
        const n = asistidas.get(e.idEstudiante) ?? 0
        return {
          estudiante: e,
          asistidas: n,
          resultado: control.calcularPorcentaje(n, sesiones.length, c.porcentajeMinimo),
          licencias: licencias.get(e.idEstudiante) ?? [],
        }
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
                <tr key={f.estudiante.idEstudiante} className={f.licencias.length > 0 ? 'con-licencias' : undefined}>
                  <td>{f.estudiante.codigo}</td>
                  <td>
                    <span className="celda-persona">
                      <span className="avatar">{f.estudiante.apellidos.charAt(0)}{f.estudiante.nombres.charAt(0)}</span>
                      {f.estudiante.apellidos} {f.estudiante.nombres}
                    </span>
                    {f.licencias.length > 0 && (
                      <div>
                        <span className="badge-licencia"><IconoReloj /> Licencias por validar: {f.licencias.length}</span>
                      </div>
                    )}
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
                    {f.licencias.length > 0 && (
                      <div>
                        <button type="button" className="btn-secundario btn-licencia" onClick={() => setModalId(f.estudiante.idEstudiante)}>
                          <IconoPortapapeles /> Validar licencias
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filaModal && (
        <div className="modal-fondo" onClick={cerrarModal}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-cabecera">
              <div>
                <h3 id="titulo-modal">Validar licencias</h3>
                <p>
                  {filaModal.estudiante.apellidos} {filaModal.estudiante.nombres} · {filaModal.licencias.length}{' '}
                  {filaModal.licencias.length === 1 ? 'licencia' : 'licencias'} por validar
                </p>
              </div>
              <button type="button" className="modal-cerrar" aria-label="Cerrar" onClick={cerrarModal}><IconoX /></button>
            </div>
            <div className="modal-cuerpo">
              {errorModal && <p className="aviso">{errorModal}</p>}
              {filaModal.licencias.map((l) => (
                <div key={l.idAsistencia} className="licencia-item">
                  <div>
                    <b>{l.fecha}</b>
                    <small>{l.tema}</small>
                  </div>
                  <div className="licencia-acciones">
                    <button type="button" className="btn-secundario btn-asistio" disabled={guardando} onClick={() => resolverLicencia(filaModal, l, 'Presente')}>
                      <IconoCheck /> Comprobada → Asistió
                    </button>
                    <button type="button" className="btn-secundario btn-ausente" disabled={guardando} onClick={() => resolverLicencia(filaModal, l, 'Ausente')}>
                      <IconoX /> No comprobada → Ausente
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
