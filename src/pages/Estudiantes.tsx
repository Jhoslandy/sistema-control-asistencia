import { useEffect, useState, type FormEvent } from 'react'
import type { Curso } from '../models'
import { listarCursos } from '../services/cursoService'
import { listarEstudiantesConMaterias, registrarEstudiante, type EstudianteConMaterias } from '../services/estudianteService'
import { validarDatos } from '../logic/validaciones'
import { IconoUsuarios } from '../components/Iconos'

const VACIO = { codigo: '', nombres: '', apellidos: '', carrera: '', cursoId: 0 }

// RF1 / CU-01 Registrar estudiante (Administrador)
export default function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState<EstudianteConMaterias[]>([])
  const [cursos, setCursos] = useState<Curso[]>([])
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState<string[]>([])
  const [exito, setExito] = useState('')

  async function cargar() {
    setEstudiantes(await listarEstudiantesConMaterias())
  }

  useEffect(() => {
    cargar()
    listarCursos().then(setCursos)
  }, [])

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setExito('')
    // Código repetido no es error: el estudiante existente se inscribe en la nueva materia (N:M)
    const errs = validarDatos(form, [])
    setErrores(errs)
    if (errs.length > 0) return
    try {
      const r = await registrarEstudiante(form)
      const sigla = cursos.find((c) => c.idCurso === form.cursoId)?.sigla ?? ''
      setExito(r === 'nuevo' ? 'Estudiante registrado correctamente' : `Estudiante existente inscrito en ${sigla}`)
      setForm(VACIO)
      cargar()
    } catch (err) {
      setErrores([(err as Error).message])
    }
  }

  const campo = (k: 'codigo' | 'nombres' | 'apellidos' | 'carrera', etiqueta: string) => (
    <label>
      {etiqueta}
      <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
    </label>
  )

  return (
    <section className="pagina">
      <div className="pagina-cabecera">
        <h2>Registrar estudiante</h2>
        <p className="subtitulo">Complete los datos del estudiante. Todos los campos son obligatorios y el código debe ser único.</p>
      </div>
      <form className="tarjeta-sca form-grilla" onSubmit={enviar}>
        <label>
          Código / CI
          <input
            value={form.codigo}
            inputMode="numeric"
            maxLength={9}
            placeholder="4 a 9 dígitos"
            onChange={(e) => setForm({ ...form, codigo: e.target.value.replace(/\D/g, '').slice(0, 9) })}
          />
        </label>
        {campo('nombres', 'Nombres')}
        {campo('apellidos', 'Apellidos')}
        {campo('carrera', 'Carrera')}
        <label>
          Curso
          <select value={form.cursoId} onChange={(e) => setForm({ ...form, cursoId: Number(e.target.value) })}>
            <option value={0}>— Seleccione —</option>
            {cursos.map((c) => (
              <option key={c.idCurso} value={c.idCurso}>
                {c.sigla} - {c.nombre}
              </option>
            ))}
          </select>
        </label>
        <button className="btn-primario"><IconoUsuarios /> Registrar</button>
      </form>
      {errores.map((m) => (
        <p key={m} className="aviso">{m}</p>
      ))}
      {exito && <p className="aviso exito">{exito}</p>}

      <h3 className="titulo-seccion">
        <span className="kpi-icono azul"><IconoUsuarios /></span>
        Estudiantes registrados
        <span className="chip">{estudiantes.length}</span>
      </h3>
      <div className="tabla-sca">
        <table>
          <thead>
            <tr><th>Código</th><th>Apellidos</th><th>Nombres</th><th>Carrera</th><th>Materias</th></tr>
          </thead>
          <tbody>
            {estudiantes.map((x) => (
              <tr key={x.idEstudiante}>
                <td>{x.codigo}</td>
                <td>
                  <span className="celda-persona">
                    <span className="avatar">{x.apellidos.charAt(0)}{x.nombres.charAt(0)}</span>
                    {x.apellidos}
                  </span>
                </td>
                <td>{x.nombres}</td>
                <td>{x.carrera}</td>
                <td><span className="subtitulo">{x.materias.map((m) => <span key={m} className="chip">{m}</span>)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
