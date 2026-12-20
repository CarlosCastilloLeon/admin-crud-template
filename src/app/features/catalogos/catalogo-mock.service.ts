import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { Page } from '../../core/page.model';
import {
  CatalogoGuardar,
  CatalogoItem,
  CatalogoQuery,
  CatalogoStatus,
} from './catalogo.model';

/**
 * Mock con forma de API real.
 *
 * Simula el contrato que tendrá el backend:
 *   GET    /api/catalogos?clave=&descripcion=&status=&page=0&size=20&sort=clave,asc
 *   POST   /api/catalogos
 *   PUT    /api/catalogos/{id}
 *   PATCH  /api/catalogos/{id}/status
 *
 * Filtrado, ordenamiento y paginación se resuelven aquí (el "servidor"),
 * nunca en la pantalla. Al conectar el backend real, este servicio se
 * sustituye por llamadas HttpClient con las mismas firmas.
 */
@Injectable({ providedIn: 'root' })
export class CatalogoMockService {
  private items: CatalogoItem[] = crearSemilla();
  private siguienteId = this.items.length + 1;

  listar(query: CatalogoQuery): Observable<Page<CatalogoItem>> {
    const { filtros, page, size, sortField, sortDirection } = query;

    const filtrados = this.items.filter((item) => {
      const coincideClave =
        !filtros.clave ||
        normalizarBusqueda(item.clave).includes(normalizarBusqueda(filtros.clave));
      const coincideDescripcion =
        !filtros.descripcion ||
        normalizarBusqueda(item.descripcion).includes(
          normalizarBusqueda(filtros.descripcion),
        );
      const coincideStatus = !filtros.status || item.status === filtros.status;
      return coincideClave && coincideDescripcion && coincideStatus;
    });

    const factor = sortDirection === 'asc' ? 1 : -1;
    const ordenados = [...filtrados].sort((a, b) => {
      const valorA = String(a[sortField as keyof CatalogoItem] ?? '');
      const valorB = String(b[sortField as keyof CatalogoItem] ?? '');
      return valorA.localeCompare(valorB, 'es', { numeric: true }) * factor;
    });

    const totalElements = ordenados.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const paginaSegura = Math.min(page, totalPages - 1);
    const inicio = paginaSegura * size;

    return of({
      content: ordenados.slice(inicio, inicio + size).map((item) => ({ ...item })),
      totalElements,
      totalPages,
      page: paginaSegura,
      size,
    }).pipe(delay(350));
  }

  crear(datos: CatalogoGuardar): Observable<CatalogoItem> {
    if (this.claveDuplicada(datos.clave)) {
      return throwError(() => new Error(`La clave "${datos.clave}" ya existe.`)).pipe(
        delay(250),
      );
    }
    const nuevo: CatalogoItem = { id: this.siguienteId++, ...normalizar(datos) };
    this.items = [...this.items, nuevo];
    return of({ ...nuevo }).pipe(delay(250));
  }

  actualizar(id: number, datos: CatalogoGuardar): Observable<CatalogoItem> {
    if (this.claveDuplicada(datos.clave, id)) {
      return throwError(() => new Error(`La clave "${datos.clave}" ya existe.`)).pipe(
        delay(250),
      );
    }
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, ...normalizar(datos) } : item,
    );
    const actualizado = this.items.find((item) => item.id === id)!;
    return of({ ...actualizado }).pipe(delay(250));
  }

  /** Baja lógica: nunca se borra el registro, solo cambia su status. */
  cambiarStatus(id: number, status: CatalogoStatus): Observable<CatalogoItem> {
    this.items = this.items.map((item) => (item.id === id ? { ...item, status } : item));
    const actualizado = this.items.find((item) => item.id === id)!;
    return of({ ...actualizado }).pipe(delay(250));
  }

  private claveDuplicada(clave: string, excluirId?: number): boolean {
    const buscada = clave.trim().toLowerCase();
    return this.items.some(
      (item) => item.id !== excluirId && item.clave.toLowerCase() === buscada,
    );
  }
}

/** Búsqueda sin acentos ni mayúsculas: "logistica" encuentra "Logística". */
function normalizarBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizar(datos: CatalogoGuardar): CatalogoGuardar {
  return {
    clave: datos.clave.trim().toUpperCase(),
    descripcion: datos.descripcion.trim(),
    status: datos.status,
  };
}

/** 56 registros deterministas para poder paginar, filtrar y ordenar. */
function crearSemilla(): CatalogoItem[] {
  const grupos: [string, string[]][] = [
    ['DEP', ['Ventas', 'Compras', 'Almacén', 'Producción', 'Calidad', 'Logística', 'Finanzas', 'Sistemas']],
    ['CAT', ['Materia prima', 'Producto terminado', 'Refacciones', 'Servicios', 'Consumibles', 'Herramientas', 'Empaque', 'Seguridad']],
    ['UNI', ['Pieza', 'Kilogramo', 'Litro', 'Metro', 'Caja', 'Tarima', 'Hora', 'Servicio']],
    ['EST', ['Nuevo', 'En revisión', 'Aprobado', 'Rechazado', 'En proceso', 'Terminado', 'Cancelado', 'En espera']],
    ['REG', ['Norte', 'Sur', 'Centro', 'Occidente', 'Oriente', 'Bajío', 'Frontera', 'Península']],
    ['TIP', ['Cliente', 'Proveedor', 'Empleado', 'Distribuidor', 'Maquilador', 'Transportista', 'Auditor', 'Consultor']],
    ['MON', ['Peso mexicano', 'Dólar americano', 'Euro', 'Real brasileño', 'Peso colombiano', 'Sol peruano', 'Peso chileno', 'Quetzal']],
  ];

  const items: CatalogoItem[] = [];
  let id = 1;
  for (const [prefijo, descripciones] of grupos) {
    descripciones.forEach((descripcion, indice) => {
      items.push({
        id: id++,
        clave: `${prefijo}-${String(indice + 1).padStart(3, '0')}`,
        descripcion,
        // Algunos inactivos para que el filtro de status tenga sentido.
        status: (id + indice) % 7 === 0 ? 'INACTIVO' : 'ACTIVO',
      });
    });
  }
  return items;
}
