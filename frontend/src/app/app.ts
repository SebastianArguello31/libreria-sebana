import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Componente raíz: solo contiene el <router-outlet> donde se muestra cada pantalla
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App {}
