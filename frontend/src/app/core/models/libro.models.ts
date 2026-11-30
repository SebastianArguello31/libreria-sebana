// Libro tal como lo devuelve la API
export interface Libro {
  id: number;
  titulo: string;
  autor: string;
  isbn: string | null;
  editorial: string | null;
  anioPublicacion: number | null;
  descripcion: string | null;
  stock: number;
  activo: boolean;
  creadoEn: string | null;
}

// Datos que se envían al crear o editar un libro
export interface LibroGuardar {
  titulo: string;
  autor: string;
  isbn: string | null;
  editorial: string | null;
  anioPublicacion: number | null;
  descripcion: string | null;
  stock: number;
} 
