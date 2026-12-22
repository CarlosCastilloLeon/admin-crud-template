import { Routes } from '@angular/router';
import { AdminLayout } from './layout/admin-layout';

/**
 * Todas las pantallas viven dentro del shell administrativo y cada
 * módulo se carga de forma diferida (lazy) con loadComponent.
 * El login, cuando exista, irá fuera del shell.
 */
export const routes: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./features/inicio/inicio-page').then((m) => m.InicioPage),
      },
      {
        path: 'catalogos',
        loadComponent: () =>
          import('./features/catalogos/catalogos-page').then((m) => m.CatalogosPage),
      },
      {
        path: 'tipos-transporte',
        loadComponent: () =>
          import('./features/tipos-transporte/tipos-transporte-page').then(
            (m) => m.TiposTransportePage,
          ),
      },
      {
        path: 'marcas-autos',
        loadComponent: () =>
          import('./features/marcas-autos/marcas-autos-page').then(
            (m) => m.MarcasAutosPage,
          ),
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./features/usuarios/usuarios-page').then((m) => m.UsuariosPage),
      },
      {
        path: 'crear-crud',
        loadComponent: () =>
          import('./features/crear-crud/crear-crud-page').then(
            (m) => m.CrearCrudPage,
          ),
      },
      { path: '**', redirectTo: 'inicio' },
    ],
  },
];
