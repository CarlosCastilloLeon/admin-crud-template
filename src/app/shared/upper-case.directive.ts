import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/**
 * Directiva de captura UpperCase (metadato `upperCase` del generador):
 * convierte a mayúsculas lo capturado en inputs de texto.
 * El servicio también normaliza al guardar, por si el valor llega por API.
 */
@Directive({ selector: '[appUpperCase]' })
export class UpperCase {
  private readonly elemento = inject<ElementRef<HTMLInputElement>>(ElementRef);

  @HostListener('input')
  protected alCapturar(): void {
    const input = this.elemento.nativeElement;
    const mayusculas = input.value.toUpperCase();
    if (mayusculas !== input.value) {
      const posicion = input.selectionStart;
      input.value = mayusculas;
      if (posicion !== null) input.setSelectionRange(posicion, posicion);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}
