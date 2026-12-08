import { Component, HostListener, inject } from '@angular/core';
import { DialogoService } from '../../core/services/dialogo.service';

@Component({
  selector: 'app-dialogo-confirmacion',
  templateUrl: './dialogo-confirmacion.html',
  styleUrl: './dialogo-confirmacion.scss',
})
export class DialogoConfirmacion {
  readonly dialogos = inject(DialogoService);

  @HostListener('document:keydown.escape')
  cancelarConEscape(): void {
    if (this.dialogos.visible()) {
      this.dialogos.responder(false);
    }
  }
}
