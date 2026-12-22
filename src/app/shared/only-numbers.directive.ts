import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/**
 * Directiva de captura Only Numbers (metadato `onlyNumbers` del generador):
 * deja pasar solo dígitos en inputs de texto, también al pegar.
 * Reutilizable por cualquier CRUD; no valida rangos, eso es del formulario.
 */
@Directive({ selector: '[appOnlyNumbers]' })
export class OnlyNumbers {
  private readonly elemento = inject<ElementRef<HTMLInputElement>>(ElementRef);

  @HostListener('input')
  protected alCapturar(): void {
    const input = this.elemento.nativeElement;
    const limpio = input.value.replace(/\D/g, '');
    if (limpio !== input.value) {
      input.value = limpio;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}
