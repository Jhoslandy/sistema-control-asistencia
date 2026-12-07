import { useState, type FormEvent } from 'react'
import { autenticar } from '../services/usuarioService'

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
    <form className="tarjeta login" onSubmit={enviar}>
      <h1>Control de Asistencia</h1>
      <label>
        Correo
        <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
      </label>
      <label>
        Contraseña
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={cargando}>{cargando ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  )
}
