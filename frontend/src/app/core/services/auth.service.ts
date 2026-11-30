import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, RegistroRequest, Rol, Usuario } from '../models/auth.models';

// Lo que se guarda de la sesión en el navegador
interface Sesion {
  token: string;
  expiraEn: string;
  usuario: Usuario;
}

// Clave de sessionStorage: la sesión se borra al cerrar la pestaña
const STORAGE_KEY = 'sebana.sesion';

// Maneja el inicio y cierre de sesión.
// Guarda el estado en una señal (signal) para que el menú, los guards y las pantallas
// se actualicen solos cuando el usuario entra o sale.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly url = `${environment.apiUrl}/auth`;
  // Al iniciar la app se recupera la sesión guardada, si sigue vigente
  private readonly sesion = signal<Sesion | null>(this.leerSesionGuardada());

  // Datos derivados de la sesión
  readonly usuario = computed(() => this.sesion()?.usuario ?? null);
  readonly estaAutenticado = computed(() => this.sesion() !== null);
  readonly esAdmin = computed(() => this.usuario()?.rol === 'ADMIN');

  // POST /api/auth/login: si es correcto, guarda el token
  login(credenciales: LoginRequest): Observable<Usuario> {
    return this.http
      .post<LoginResponse>(`${this.url}/login`, credenciales)
      .pipe(map((res) => this.iniciarSesion(res)));
  }

  // POST /api/auth/registro: crea la cuenta y entra directamente
  registrar(datos: RegistroRequest): Observable<Usuario> {
    return this.http
      .post<LoginResponse>(`${this.url}/registro`, datos)
      .pipe(map((res) => this.iniciarSesion(res)));
  }

  // Borra la sesión y vuelve al login
  logout(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.sesion.set(null);
    this.router.navigate(['/login']);
  }

  // Token para el interceptor; si ya venció, cierra la sesión
  getToken(): string | null {
    const s = this.sesion();
    if (!s) return null;
    if (this.estaVencida(s)) {
      this.logout();
      return null;
    }
    return s.token;
  }

  // true si el usuario tiene alguno de los roles indicados (lo usa rolGuard)
  tieneRol(...roles: Rol[]): boolean {
    const rol = this.usuario()?.rol;
    return rol !== undefined && roles.includes(rol);
  }

  private guardarSesion(sesion: Sesion): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sesion));
    this.sesion.set(sesion);
  }

  private iniciarSesion(res: LoginResponse): Usuario {
    this.guardarSesion({ token: res.token, expiraEn: res.expiraEn, usuario: res.usuario });
    return res.usuario;
  }

  // Lee la sesión de sessionStorage y la descarta si está dañada o vencida
  private leerSesionGuardada(): Sesion | null {
    try {
      const json = sessionStorage.getItem(STORAGE_KEY);
      if (!json) return null;

      const sesion = JSON.parse(json) as Sesion;
      if (this.estaVencida(sesion)) {
        sessionStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return sesion;
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  // Compara la fecha de vencimiento del token con la hora actual
  private estaVencida(sesion: Sesion): boolean {
    return new Date(sesion.expiraEn).getTime() <= Date.now();
  }
}
