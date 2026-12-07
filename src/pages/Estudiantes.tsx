import { useEffect, useState, type FormEvent } from 'react'
import type { Curso, Estudiante } from '../models'
import { listarCursos } from '../services/cursoService'
import { listarEstudiantes, registrarEstudiante } from '../services/estudianteService'
import { validarDatos } from '../logic/validaciones'

const VACIO = { codigo: '', nombres: '', apellidos: '', carrera: '', cursoId: 0 }

// RF1 / CU-01 Registrar estudiante (Administrador)
export default function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [cursos, setCursos] = useState<Curso[]>([])
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState<string[]>([])
  const [exito, setExito] = useState('')

  async function cargar() {
    setEstudiantes(await listarEstudiantes())
  }

  useEffect(() => {
    cargar()
    listarCursos().then(setCursos)
  }, [])

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setExito('')
    const errs = validarDatos(form, estudiantes.map((x) => x.codigo))
    setErrores(errs)
    if (errs.length > 0) return
    try {
      await registrarEstudiante(form)
      setExito('Estudiante registrado correctamente')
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
    <section>
      <h2>Registrar estudiante</h2>
      <form className="tarjeta grilla" onSubmit={enviar}>
        {campo('codigo', 'Código / CI')}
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
        <button>Registrar</button>
      </form>
      {errores.map((m) => (
        <p key={m} className="error">{m}</p>
      ))}
      {exito && <p className="exito">{exito}</p>}

      <h2>Estudiantes registrados ({estudiantes.length})</h2>
      <table>
        <thead>
          <tr><th>Código</th><th>Apellidos</th><th>Nombres</th><th>Carrera</th></tr>
        </thead>
        <tbody>
          {estudiantes.map((x) => (
            <tr key={x.idEstudiante}>
              <td>{x.codigo}</td><td>{x.apellidos}</td><td>{x.nombres}</td><td>{x.carrera}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
