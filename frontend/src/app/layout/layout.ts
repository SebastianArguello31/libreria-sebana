import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ETIQUETA_ROL } from '../core/models/usuario.models';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  private readonly auth = inject(AuthService);

  readonly usuario = this.auth.usuario;
  readonly esAdmin = this.auth.esAdmin;
  readonly etiquetaRol = ETIQUETA_ROL;

  salir(): void {
    this.auth.logout();
  }
}
