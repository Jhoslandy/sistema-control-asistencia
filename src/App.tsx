import { useEffect, useState } from 'react'
import type { Usuario } from './models'
import { supabase } from './lib/supabase'
import { cerrarSesion, obtenerPerfil } from './services/usuarioService'
import Login from './pages/Login'
import Estudiantes from './pages/Estudiantes'
import Materias from './pages/Materias'
import Asistencia from './pages/Asistencia'
import Historial from './pages/Historial'
import Porcentaje from './pages/Porcentaje'
import { IconoDiana, IconoGrafico, IconoPortapapeles, IconoReloj, IconoSalir, IconoUsuarios, Logo } from './components/Iconos'

// Solo presentación: ícono de cada opción del menú
const ICONOS_MENU: Record<string, React.ReactNode> = {
  Estudiantes: <IconoUsuarios />,
  Materias: <IconoDiana />,
  Asistencia: <IconoPortapapeles />,
  Historial: <IconoReloj />,
  Porcentaje: <IconoGrafico />,
}

const PAGINAS = {
  Administrador: ['Estudiantes', 'Materias', 'Historial'],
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
      <header className="barra-app">
        <div className="marca-app">
          <Logo tam={40} />
          <div>
            <strong>SCA</strong>
            <small>Control de Asistencia Estudiantil</small>
          </div>
        </div>
        <nav className="menu">
          <div className="menu-lista">
            {PAGINAS[usuario.rol].map((p) => (
              <button key={p} className={p === pagina ? 'activo' : ''} onClick={() => setPagina(p)}>{ICONOS_MENU[p]}{p}</button>
            ))}
          </div>
        </nav>
        <span className="usuario-app">
          <span className="avatar">{usuario.nombre.charAt(0)}</span>
          {usuario.nombre} <span className="rol">({usuario.rol})</span>
        </span>
        <button className="btn-secundario" onClick={salir}><IconoSalir /> Salir</button>
      </header>
      <main>
        {pagina === 'Estudiantes' && <Estudiantes />}
        {pagina === 'Materias' && <Materias />}
        {pagina === 'Asistencia' && <Asistencia usuario={usuario} />}
        {pagina === 'Historial' && <Historial usuario={usuario} />}
        {pagina === 'Porcentaje' && <Porcentaje usuario={usuario} />}
      </main>
    </>
  )
}

export default App
