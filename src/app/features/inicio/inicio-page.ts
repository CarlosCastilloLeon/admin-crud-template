import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Card } from 'primeng/card';
import { PageHeader } from '../../shared/page-header';

/** Pantalla de inicio: punto de entrada a los módulos de la plantilla. */
@Component({
  selector: 'app-inicio-page',
  imports: [RouterLink, Card, PageHeader],
  template: `
    <app-page-header
      titulo="Inicio"
      subtitulo="Plantilla genérica para catálogos, consultas y reportes."
    />

    <div class="modulos">
      <a routerLink="/catalogos" class="modulo">
        <p-card>
          <i class="pi pi-list modulo__icono"></i>
          <h2>Catálogos</h2>
          <p>
            Primer CRUD de la plantilla: clave, descripción y status, con
            filtros, ordenamiento y paginación en servidor (mock).
          </p>
        </p-card>
      </a>
    </div>
  `,
  styles: `
    .modulos {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(16rem, 22rem));
      gap: 1rem;
    }
    .modulo { text-decoration: none; color: inherit; }
    .modulo__icono { font-size: 1.6rem; color: var(--p-primary-color); }
    h2 { margin: .7rem 0 .4rem; font-size: 1.1rem; }
    p { margin: 0; color: var(--p-text-muted-color); line-height: 1.45; }
  `,
})
export class InicioPage {}
