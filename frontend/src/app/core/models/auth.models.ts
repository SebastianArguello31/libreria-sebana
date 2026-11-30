// Tipos que reflejan los DTOs del backend (mismo nombre de campos que el JSON)
export type Rol = 'ADMIN' | 'USUARIO';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegistroRequest {
  email: string;
  nombreCompleto: string;
  password: string;
}

export interface Usuario {
  id: number;
  email: string;
  nombreCompleto: string;
  rol: Rol;
  activo: boolean;
  creadoEn: string;
}

// Respuesta del login y del registro: token JWT, vencimiento y datos del usuario
export interface LoginResponse {
  token: string;
  tipo: string;
  expiraEn: string;
  usuario: Usuario;
}

// Formato de error común de la API; "campos" trae los errores de validación por campo
export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  mensaje: string;
  path: string;
  campos?: Record<string, string>;
}
