import { Rol } from './auth.models';

// Datos para crear y editar usuarios desde la administración
export interface UsuarioCrear {
  email: string;
  nombreCompleto: string;
  password: string;
  rol: Rol;
}

export interface UsuarioActualizar {
  email: string;
  nombreCompleto: string;
  rol: Rol;
}

// Filtros y paginación del listado de usuarios (se envían como parámetros de la URL)
export interface FiltroUsuarios {
  texto?: string;
  rol?: Rol | '';
  activo?: boolean | null;
  page: number;
  size: number;
  sort?: string;
}

// Nombre amigable de cada rol
export const ETIQUETA_ROL: Record<Rol, string> = {
  ADMIN: 'Administrador',
  USUARIO: 'Socio lector',
};
