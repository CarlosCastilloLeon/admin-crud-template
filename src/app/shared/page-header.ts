import { Component, input } from '@angular/core';

/** Encabezado estándar de módulo: breadcrumb simple + título + subtítulo. */
@Component({
  selector: 'app-page-header',
  template: `
    <header class="page-header">
      <nav class="breadcrumb" aria-label="Ruta de navegación">
        <span>Inicio</span>
        <i class="pi pi-angle-right"></i>
        <span aria-current="page">{{ titulo() }}</span>
      </nav>
      <h1>{{ titulo() }}</h1>
      @if (subtitulo()) {
        <p>{{ subtitulo() }}</p>
      }
    </header>
  `,
  styles: `
    .page-header { margin-bottom: 1rem; }
    .breadcrumb {
      display: flex; align-items: center; gap: .35rem;
      font-size: .8rem; color: var(--p-text-muted-color);
    }
    .breadcrumb i { font-size: .7rem; }
    h1 { margin: .35rem 0 0; font-size: 1.45rem; font-weight: 650; }
    p { margin: .25rem 0 0; color: var(--p-text-muted-color); }
  `,
})
export class PageHeader {
  readonly titulo = input.required<string>();
  readonly subtitulo = input('');
}
