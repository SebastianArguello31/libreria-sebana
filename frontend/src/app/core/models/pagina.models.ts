// Respuesta paginada de Spring (por ejemplo, GET /api/usuarios?page=0&size=10)
export interface Pagina<T> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
