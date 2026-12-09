// Tipos del modelo (mismos nombres que el diagrama de clases)

export type Rol = 'Administrador' | 'Docente'
export type EstadoAsistencia = 'Presente' | 'Ausente' | 'Tardanza' | 'Licencia'

export interface Usuario {
  idUsuario: number
  nombre: string
  correo: string
  rol: Rol
}

export interface Estudiante {
  idEstudiante: number
  codigo: string
  nombres: string
  apellidos: string
  carrera: string
}

export interface Curso {
  idCurso: number
  sigla: string
  nombre: string
  porcentajeMinimo: number
  docenteId: number
}

export interface SesionClase {
  idSesion: number
  cursoId: number
  fecha: string
  tema: string
}

export interface Asistencia {
  idAsistencia?: number
  estudianteId: number
  sesionId: number
  estado: EstadoAsistencia
  fechaHora: string
}
