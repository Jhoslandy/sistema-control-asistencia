import { useState, type FormEvent } from 'react'
import { autenticar } from '../services/usuarioService'
import { Logo } from '../components/Iconos'

export default function Login({ alIngresar }: { alIngresar: () => void }) {
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (correo.trim() === '' || password === '') {
      setError('Ingrese correo y contraseña')
      return
    }
    setCargando(true)
    const msg = await autenticar(correo, password)
    setCargando(false)
    if (msg) setError(msg)
    else alIngresar()
  }

  return (
    <div className="login-pagina">
      <aside className="login-imagen">
        <div className="login-marca">
          <Logo tam={40} />
          <div>
            <strong>Control de Asistencia</strong>
            <span>Sistema de Control de Asistencia Estudiantil</span>
          </div>
        </div>
        <p className="login-frase">Registra tu puntualidad día a día</p>
      </aside>

      <div className="login-panel">
        <form className="login" onSubmit={enviar}>
          <div className="login-logo"><Logo /></div>
          <h1>Iniciar Sesión</h1>
          <p className="login-subtitulo">Control de Asistencia de Alumnos</p>
          <p className="login-ayuda">Ingresa tus credenciales para continuar</p>

          <label className="campo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
            <input type="email" placeholder="Correo institucional" aria-label="Correo" value={correo} onChange={(e) => setCorreo(e.target.value)} />
          </label>
          <label className="campo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            <input type="password" placeholder="Contraseña" aria-label="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>

          {error && <p className="error">{error}</p>}
          <button className="btn-primario login-boton" disabled={cargando}>
            <span>{cargando ? 'Ingresando…' : 'Ingresar'}</span>
            <span className="flecha" aria-hidden="true">→</span>
          </button>
        </form>
        <p className="login-pie">© Sistema de Control de Asistencia · UMSA</p>
      </div>
    </div>
  )
}
