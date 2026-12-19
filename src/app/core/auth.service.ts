import { Injectable, signal } from '@angular/core';

export interface UsuarioDemo {
  nombre: string;
  correo: string;
  iniciales: string;
  rol: string;
}

/**
 * Usuario demo del shell. Cuando exista backend, este servicio se
 * sustituye por el login real (JWT/sesión) y un endpoint /me;
 * el layout solo consume `usuario()`.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly usuario = signal<UsuarioDemo>({
    nombre: 'Alfred Demo',
    correo: 'demo@empresa.example',
    iniciales: 'AD',
    rol: 'Administrador',
  });

  cerrarSesionDemo(): void {
    // Sin backend no hay sesión que invalidar: es solo la acción de UI.
    // Aquí irá la llamada al endpoint de logout + redirect a /login.
  }
}
