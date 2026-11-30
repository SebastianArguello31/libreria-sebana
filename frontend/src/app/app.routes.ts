import { Routes } from '@angular/router';
import { guestGuard, rolGuard } from './core/guards/auth.guards';

// Rutas de la aplicación.
// Las pantallas se cargan de forma diferida (loadComponent / loadChildren): el código de
// cada una se descarga recién cuando se visita. Los guards controlan quién puede entrar.
export const routes: Routes = [
  {
    // Login y registro: solo para visitantes (guestGuard)
    path: 'login',
    title: 'Ingresar | Biblioteca Sebana',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'registro',
    title: 'Crear cuenta | Biblioteca Sebana',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/registro/registro').then((m) => m.Registro),
  },
  {
    path: '',
    // Pantallas con barra superior y footer (layout común)
    loadComponent: () => import('./layout/layout').then((m) => m.Layout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Catálogo | Biblioteca Sebana',
        loadComponent: () =>
          import('./features/prestamos/catalogo/catalogo_libros').then((m) => m.CatalogoLibros),
      },
      {
        path: 'catalogo',
        pathMatch: 'full',
        redirectTo: '',
      },
      {
        // Detalle público de un libro
        path: 'libros/:id',
        title: 'Detalle del libro | Biblioteca Sebana',
        loadComponent: () =>
          import('./features/prestamos/detalle/libro_detalle').then((m) => m.LibroDetalle),
      },
      {
        // Solo para socios lectores
        path: 'mis-prestamos',
        title: 'Mis préstamos | Biblioteca Sebana',
        canActivate: [rolGuard('USUARIO')],
        loadComponent: () =>
          import('./features/prestamos/mis-prestamos/mis_prestamos').then((m) => m.MisPrestamos),
      },
      {
        // Sección de administración: solo para el rol ADMIN
        path: 'admin',
        canActivate: [rolGuard('ADMIN')],
        children: [
          {
            path: 'usuarios',
            loadChildren: () =>
              import('./features/usuarios/usuarios.routes').then((m) => m.USUARIOS_ROUTES),
          },
          {
            path: 'prestamos',
            title: 'Gestión de préstamos | Biblioteca Sebana',
            loadComponent: () =>
              import('./features/prestamos/admin/admin_prestamos').then((m) => m.AdminPrestamos),
          },
          {
            path: 'libros',
            title: 'Libros | Biblioteca Sebana',
            loadChildren: () =>
              import('./features/libros/libros.routes').then((m) => m.LIBROS_ROUTES),
          },
        ],
      },
    ],
  },
  {
    // Cualquier ruta desconocida vuelve al catálogo
    path: '**',
    redirectTo: '',
  },
];
