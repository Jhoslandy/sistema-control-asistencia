import { useEffect, useState, type FormEvent } from 'react'
import type { Curso, Usuario } from '../models'
import { cambiarDocente, listarCursos, registrarCurso, validarCurso } from '../services/cursoService'
import { listarDocentes } from '../services/usuarioService'
import { IconoDiana, IconoPortapapeles } from '../components/Iconos'

const VACIO = { sigla: '', nombre: '', porcentajeMinimo: '', docenteId: 0 }

// Administrador.registrarCurso(c: Curso) y Docente dicta Curso (1:N)
export default function Materias() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [docentes, setDocentes] = useState<Usuario[]>([])
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState<string[]>([])
  const [exito, setExito] = useState('')

  async function cargar() {
    setCursos(await listarCursos())
  }

  useEffect(() => {
    cargar()
    listarDocentes().then(setDocentes)
  }, [])

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setExito('')
    const c: Curso = {
      idCurso: 0,
      sigla: form.sigla,
      nombre: form.nombre,
      porcentajeMinimo: form.porcentajeMinimo === '' ? NaN : Number(form.porcentajeMinimo),
      docenteId: form.docenteId,
    }
    const errs = validarCurso(c, cursos.map((x) => x.sigla))
    setErrores(errs)
    if (errs.length > 0) return
    try {
      await registrarCurso(c)
      setExito('Materia registrada correctamente')
      setForm(VACIO)
      cargar()
    } catch (err) {
      setErrores([(err as Error).message])
    }
  }

  async function reasignar(cursoId: number, docenteId: number) {
    setErrores([])
    setExito('')
    try {
      await cambiarDocente(cursoId, docenteId)
      setExito('Docente asignado correctamente')
      cargar()
    } catch (err) {
      setErrores([(err as Error).message])
    }
  }

  const selectDocente = (valor: number, alCambiar: (id: number) => void) => (
    <select value={valor} onChange={(e) => alCambiar(Number(e.target.value))}>
      {valor === 0 && <option value={0}>— Seleccione —</option>}
      {docentes.map((d) => (
        <option key={d.idUsuario} value={d.idUsuario}>{d.nombre}</option>
      ))}
    </select>
  )

  return (
    <section className="pagina">
      <div className="pagina-cabecera">
        <h2>Registrar materia</h2>
        <p className="subtitulo">Cree la materia y asígnela a un docente. La sigla debe ser única y el mínimo entre 0 y 100 %.</p>
      </div>
      <form className="tarjeta-sca form-grilla" onSubmit={enviar}>
        <label>
          Sigla
          <input value={form.sigla} onChange={(e) => setForm({ ...form, sigla: e.target.value })} />
        </label>
        <label>
          Nombre
          <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
        </label>
        <label>
          Porcentaje mínimo (%)
          <input type="number" min={0} max={100} step="0.01" value={form.porcentajeMinimo}
            onChange={(e) => setForm({ ...form, porcentajeMinimo: e.target.value })} />
        </label>
        <label>
          Docente
          {selectDocente(form.docenteId, (id) => setForm({ ...form, docenteId: id }))}
        </label>
        <button className="btn-primario"><IconoPortapapeles /> Registrar</button>
      </form>
      {errores.map((m) => (
        <p key={m} className="aviso">{m}</p>
      ))}
      {exito && <p className="aviso exito">{exito}</p>}

      <h3 className="titulo-seccion">
        <span className="kpi-icono violeta"><IconoDiana /></span>
        Materias registradas
        <span className="chip">{cursos.length}</span>
      </h3>
      <div className="tabla-sca">
        <table>
          <thead>
            <tr><th>Sigla</th><th>Nombre</th><th>Mínimo</th><th>Docente</th></tr>
          </thead>
          <tbody>
            {cursos.map((c) => (
              <tr key={c.idCurso}>
                <td>{c.sigla}</td>
                <td>{c.nombre}</td>
                <td>{c.porcentajeMinimo} %</td>
                <td>{selectDocente(c.docenteId, (id) => reasignar(c.idCurso, id))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
