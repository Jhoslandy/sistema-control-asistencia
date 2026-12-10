import { useEffect, useState } from 'react'
import type { Curso, Estudiante, Usuario } from '../models'
import { listarCursos, listarCursosDocente } from '../services/cursoService'
import { listarEstudiantes } from '../services/estudianteService'
import { listarEstudiantesDeCursos } from '../services/inscripcionService'
import { consultarHistorial, type FilaHistorial } from '../services/asistenciaService'
import { validarRango } from '../logic/validaciones'
import { IconoCalendario, IconoCheck, IconoReloj, IconoX } from '../components/Iconos'

// RF3 / CU-03 Consultar historial (Administrador, Docente)
export default function Historial({ usuario }: { usuario: Usuario }) {
  const [tipo, setTipo] = useState<'estudiante' | 'curso'>('estudiante')
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [cursos, setCursos] = useState<Curso[]>([])
  const [id, setId] = useState(0)
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [filas, setFilas] = useState<FilaHistorial[] | null>(null)
  const [error, setError] = useState('')

  // Administrador ve todo; Docente solo sus materias y los estudiantes inscritos en ellas
  useEffect(() => {
    if (usuario.rol === 'Administrador') {
      listarEstudiantes().then(setEstudiantes)
      listarCursos().then(setCursos)
      return
    }
    listarCursosDocente(usuario.idUsuario).then(async (cs) => {
      setCursos(cs)
      setEstudiantes(await listarEstudiantesDeCursos(cs.map((c) => c.idCurso)))
    })
  }, [usuario.idUsuario, usuario.rol])

  async function consultar() {
    setFilas(null)
    if (!id) return setError(`Seleccione un ${tipo}`)
    const err = validarRango(desde, hasta)
    if (err) return setError(err)
    setError('')
    const filtro = tipo === 'estudiante' ? { estudianteId: id, desde, hasta } : { cursoId: id, desde, hasta }
    setFilas(await consultarHistorial(filtro))
  }

  return (
    <section className="pagina">
      <div className="pagina-cabecera">
        <h2>Historial de asistencia</h2>
        <p className="subtitulo">
          Consulte las asistencias por estudiante o por curso
          <span className="chip"><IconoCalendario /> Filtro por rango de fechas</span>
        </p>
      </div>
      <div className="tarjeta-sca form-grilla">
        <label>
          Consultar por
          <select value={tipo} onChange={(e) => { setTipo(e.target.value as 'estudiante' | 'curso'); setId(0); setFilas(null) }}>
            <option value="estudiante">Estudiante</option>
            <option value="curso">Curso</option>
          </select>
        </label>
        <label>
          {tipo === 'estudiante' ? 'Estudiante' : 'Curso'}
          <select value={id} onChange={(e) => setId(Number(e.target.value))}>
            <option value={0}>— Seleccione —</option>
            {tipo === 'estudiante'
              ? estudiantes.map((e) => <option key={e.idEstudiante} value={e.idEstudiante}>{e.codigo} - {e.apellidos} {e.nombres}</option>)
              : cursos.map((c) => <option key={c.idCurso} value={c.idCurso}>{c.sigla} - {c.nombre}</option>)}
          </select>
        </label>
        <label>
          Desde
          <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </label>
        <label>
          Hasta
          <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </label>
        <button className="btn-primario" onClick={consultar}><IconoReloj /> Consultar</button>
      </div>
      {error && <p className="aviso">{error}</p>}
      {filas && filas.length === 0 && <p className="aviso neutro">No hay asistencias registradas en ese rango.</p>}
      {filas && filas.length > 0 && (
        <div className="tabla-sca">
          <table>
            <thead>
              <tr><th>Fecha</th><th>Tema</th><th>Estudiante</th><th>Estado</th><th>Registrado</th></tr>
            </thead>
            <tbody>
              {filas.map((f, i) => (
                <tr key={i}>
                  <td>{f.fecha}</td>
                  <td>{f.tema}</td>
                  <td>
                    <span className="celda-persona">
                      <span className="avatar">{f.estudiante.charAt(0)}</span>
                      {f.estudiante}
                    </span>
                  </td>
                  <td><span className={'pildora ' + f.estado}>{f.estado === 'Ausente' ? <IconoX /> : <IconoCheck />}{f.estado}</span></td>
                  <td>{f.fechaHora}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
