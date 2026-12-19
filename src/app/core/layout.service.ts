import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'admin-crud-template:sidebar-collapsed';

/**
 * Estado del shell administrativo.
 * - Escritorio: sidebar colapsable a solo iconos (persistido).
 * - Móvil: sidebar como overlay que se abre/cierra.
 */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly sidebarCollapsed = signal(this.readCollapsed());
  readonly mobileSidebarOpen = signal(false);

  toggleSidebar(): void {
    if (window.innerWidth < 900) {
      this.mobileSidebarOpen.update((open) => !open);
      return;
    }
    this.sidebarCollapsed.update((collapsed) => !collapsed);
    localStorage.setItem(STORAGE_KEY, String(this.sidebarCollapsed()));
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  private readCollapsed(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }
}
