import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DialogoConfirmacion } from './shared/dialogo-confirmacion/dialogo-confirmacion';
import { Notificaciones } from './shared/notificaciones/notificaciones';

// Componente raíz: contiene la pantalla actual y los elementos globales.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DialogoConfirmacion, Notificaciones],
  templateUrl: './app.html',
})
export class App {}
