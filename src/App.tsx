import { useEffect, useState } from 'react'
import type { Usuario } from './models'
import { supabase } from './lib/supabase'
import { cerrarSesion, obtenerPerfil } from './services/usuarioService'
import Login from './pages/Login'
import Estudiantes from './pages/Estudiantes'
import Asistencia from './pages/Asistencia'
import Historial from './pages/Historial'
import Porcentaje from './pages/Porcentaje'

const PAGINAS = {
  Administrador: ['Estudiantes', 'Historial'],
  Docente: ['Asistencia', 'Historial', 'Porcentaje'],
}

function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)
  const [aviso, setAviso] = useState('')
  const [pagina, setPagina] = useState('')

  async function cargarPerfil() {
    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      setUsuario(null)
      setCargando(false)
      return
    }
    const u = await obtenerPerfil()
    if (!u) {
      setAviso('El usuario no tiene un rol asignado en el sistema')
      await cerrarSesion()
    } else {
      setAviso('')
      setPagina(PAGINAS[u.rol][0])
    }
    setUsuario(u)
    setCargando(false)
  }

  useEffect(() => {
    cargarPerfil()
  }, [])

  async function salir() {
    await cerrarSesion()
    setUsuario(null)
  }

  if (cargando) return <p className="centro">Cargando…</p>
  if (!usuario) {
    return (
      <main className="centro">
        <Login alIngresar={cargarPerfil} />
        {aviso && <p className="error">{aviso}</p>}
      </main>
    )
  }

  return (
    <>
      <header>
        <strong>SCA</strong>
        <nav>
          {PAGINAS[usuario.rol].map((p) => (
            <button key={p} className={p === pagina ? 'activo' : ''} onClick={() => setPagina(p)}>{p}</button>
          ))}
        </nav>
        <span className="usuario">{usuario.nombre} ({usuario.rol})</span>
        <button onClick={salir}>Salir</button>
      </header>
      <main>
        {pagina === 'Estudiantes' && <Estudiantes />}
        {pagina === 'Asistencia' && <Asistencia />}
        {pagina === 'Historial' && <Historial />}
        {pagina === 'Porcentaje' && <Porcentaje />}
      </main>
    </>
  )
}

export default App
