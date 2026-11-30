import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

// Servicios globales de la aplicación
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Rutas de la SPA; withComponentInputBinding pasa los parámetros de la URL (:id) como input()
    provideRouter(routes, withComponentInputBinding()),
    // HttpClient con el interceptor que agrega el token JWT a cada petición
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
