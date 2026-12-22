import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { AuthService } from '../core/auth.service';
import { LayoutService } from '../core/layout.service';

interface MenuItem {
  etiqueta: string;
  icono: string;
  ruta: string;
}

/**
 * Shell administrativo: topbar (hamburguesa + logo | usuario),
 * sidebar colapsable y área central con router-outlet.
 * Toast y ConfirmDialog viven aquí, una sola vez para toda la app.
 */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Avatar, Button, Toast, ConfirmDialog],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayout {
  protected readonly layout = inject(LayoutService);
  protected readonly auth = inject(AuthService);
  private readonly mensajes = inject(MessageService);

  protected readonly menuUsuarioAbierto = signal(false);

  protected readonly menu: MenuItem[] = [
    { etiqueta: 'Inicio', icono: 'pi pi-home', ruta: '/inicio' },
    { etiqueta: 'Catálogos', icono: 'pi pi-list', ruta: '/catalogos' },
    { etiqueta: 'Tipos Transporte', icono: 'pi pi-list', ruta: '/tipos-transporte' },
    { etiqueta: 'Marcas autos', icono: 'pi pi-list', ruta: '/marcas-autos' },
    { etiqueta: 'Permisos', icono: 'pi pi-list', ruta: '/usuarios' },
    { etiqueta: 'CREAR CRUD', icono: 'pi pi-wrench', ruta: '/crear-crud' },
  ];

  protected cerrarSesion(): void {
    this.menuUsuarioAbierto.set(false);
    this.auth.cerrarSesionDemo();
    this.mensajes.add({
      severity: 'info',
      summary: 'Sesión demo',
      detail: 'Aquí irá el cierre de sesión real contra el backend.',
    });
  }
}
