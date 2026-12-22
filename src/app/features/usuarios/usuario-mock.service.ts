import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { Page } from '../../core/page.model';
import {
  LovOption,
  Usuario,
  UsuarioActualizar,
  UsuarioCrear,
  UsuarioQuery,
} from './usuario.model';

/** Error con la forma común del contrato: status HTTP, código y campos. */
export class UsuarioApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: string[] = [],
  ) {
    super(message);
  }
}

/**
 * Mock con forma de API real, generado desde la especificación del panel
 * CREAR CRUD (título Permisos, entidad Usuario). Simula los cinco
 * endpoints POST:
 *   POST /api/usuarios/getAllDataPagination
 *   POST /api/usuarios/getDataById
 *   POST /api/usuarios/create   (sin clave: la genera el servidor)
 *   POST /api/usuarios/update
 *   POST /api/usuarios/delete  (baja lógica por status)
 *
 * Filtrado, orden y paginación se resuelven aquí (el "servidor"), nunca en
 * la pantalla. Al conectar el backend, se sustituye por HttpClient con las
 * mismas firmas sin tocar las pantallas.
 */
@Injectable({ providedIn: 'root' })
export class UsuarioMockService {
  private items: Usuario[] = crearSemilla();
  private siguienteId = this.items.length + 1;
  /** La clave es Disabled en el formulario: la genera el servidor. */
  private siguienteClave =
    Math.max(...this.items.map((item) => item.clave)) + 1;

  /** LOV de status: opciones guardables. El 'T' de filtro lo agrega la pantalla. */
  getStatus(): Observable<LovOption[]> {
    return of([
      { label: 'Activo', value: 'A' },
      { label: 'Inactivo', value: 'I' },
    ]).pipe(delay(150));
  }

  getAllDataPagination(payload: UsuarioQuery): Observable<Page<Usuario>> {
    const { filters, page, size, sortField, sortDirection } = payload;

    const filtrados = this.items.filter((item) => {
      const coincideClave =
        !filters.clave || String(item.clave).includes(filters.clave.trim());
      const coincideNombre =
        !filters.nombre.trim() ||
        normalizarBusqueda(item.nombre).includes(
          normalizarBusqueda(filters.nombre),
        );
      const coincideStatus =
        filters.status === 'T' || item.status === filters.status;
      return coincideClave && coincideNombre && coincideStatus;
    });

    const factor = sortDirection === 'asc' ? 1 : -1;
    const ordenados = [...filtrados].sort((a, b) => {
      const valorA = a[sortField as keyof Usuario];
      const valorB = b[sortField as keyof Usuario];
      const comparacion =
        typeof valorA === 'number' && typeof valorB === 'number'
          ? valorA - valorB
          : String(valorA ?? '').localeCompare(String(valorB ?? ''), 'es', {
              numeric: true,
            });
      return comparacion * factor;
    });

    const totalElements = ordenados.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const paginaSegura = Math.min(Math.max(page, 0), totalPages - 1);
    const inicio = paginaSegura * size;

    return of({
      content: ordenados.slice(inicio, inicio + size).map((item) => ({ ...item })),
      totalElements,
      totalPages,
      page: paginaSegura,
      size,
    }).pipe(delay(350));
  }

  getDataById(payload: { id: number }): Observable<Usuario> {
    const item = this.items.find((registro) => registro.id === payload.id);
    if (!item) return this.errorNoEncontrado(payload.id);
    return of({ ...item }).pipe(delay(200));
  }

  /**
   * Alta sin clave en el payload: el servidor genera la clave consecutiva
   * (única por construcción) y la devuelve. Una clave enviada por el
   * cliente se ignora, porque el campo es Disabled.
   */
  create(payload: UsuarioCrear): Observable<Usuario> {
    const datos: UsuarioCrear = { nombre: payload.nombre, status: payload.status };
    const error = this.validar(datos);
    if (error) return throwError(() => error).pipe(delay(250));
    const nuevo: Usuario = {
      id: this.siguienteId++,
      clave: this.siguienteClave++,
      ...normalizar(datos),
    };
    this.items = [...this.items, nuevo];
    return of({ ...nuevo }).pipe(delay(250));
  }

  update(payload: UsuarioActualizar): Observable<Usuario> {
    const existente = this.items.find((item) => item.id === payload.id);
    if (!existente) return this.errorNoEncontrado(payload.id);
    if (payload.clave !== existente.clave) {
      return throwError(
        () =>
          new UsuarioApiError(
            400,
            'VALIDATION_ERROR',
            'La clave es generada por el servidor y no se puede modificar.',
            ['clave'],
          ),
      ).pipe(delay(250));
    }
    const error = this.validar(payload);
    if (error) return throwError(() => error).pipe(delay(250));
    this.items = this.items.map((item) =>
      item.id === payload.id
        ? { id: item.id, clave: item.clave, ...normalizar(payload) }
        : item,
    );
    const actualizado = this.items.find((item) => item.id === payload.id)!;
    return of({ ...actualizado }).pipe(delay(250));
  }

  /** Baja lógica: cambia status a 'I', nunca borra el registro. */
  delete(payload: { id: number }): Observable<Usuario> {
    const existente = this.items.find((item) => item.id === payload.id);
    if (!existente) return this.errorNoEncontrado(payload.id);
    this.items = this.items.map((item) =>
      item.id === payload.id ? { ...item, status: 'I' as const } : item,
    );
    const actualizado = this.items.find((item) => item.id === payload.id)!;
    return of({ ...actualizado }).pipe(delay(250));
  }

  private validar(datos: UsuarioCrear): UsuarioApiError | null {
    if (!datos.nombre.trim()) {
      return new UsuarioApiError(
        400,
        'VALIDATION_ERROR',
        'El nombre es requerido.',
        ['nombre'],
      );
    }
    if (datos.nombre.trim().length > 25) {
      return new UsuarioApiError(
        400,
        'VALIDATION_ERROR',
        'El nombre admite máximo 25 caracteres.',
        ['nombre'],
      );
    }
    if (datos.status !== 'A' && datos.status !== 'I') {
      return new UsuarioApiError(
        400,
        'VALIDATION_ERROR',
        'El status debe ser A (activo) o I (inactivo).',
        ['status'],
      );
    }
    return null;
  }

  private errorNoEncontrado(id: number): Observable<never> {
    return throwError(
      () =>
        new UsuarioApiError(
          404,
          'NOT_FOUND',
          `No existe un usuario con id ${id}.`,
          ['id'],
        ),
    ).pipe(delay(200));
  }
}

/** Búsqueda sin acentos ni mayúsculas: "logistica" encuentra "LOGÍSTICA". */
function normalizarBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizar(datos: UsuarioCrear): UsuarioCrear {
  return {
    nombre: datos.nombre.trim().toUpperCase(),
    status: datos.status,
  };
}

/** 36 usuarios/permisos ficticios para paginar, filtrar y ordenar. */
function crearSemilla(): Usuario[] {
  const nombres = [
    'ADMINISTRADOR', 'SUPERVISOR', 'CONSULTA', 'CAPTURISTA', 'VENTAS',
    'COMPRAS', 'INVENTARIOS', 'LOGÍSTICA', 'TESORERÍA',
    'CRÉDITO Y COBRANZA', 'NÓMINA', 'RECURSOS HUMANOS', 'CONTABILIDAD',
    'FACTURACIÓN', 'EMBARQUES', 'PRODUCCIÓN', 'CALIDAD', 'MANTENIMIENTO',
    'SISTEMAS', 'SOPORTE TÉCNICO', 'AUDITORÍA', 'GERENCIA', 'DIRECCIÓN',
    'ATENCIÓN A CLIENTES', 'ALMACÉN', 'TRÁFICO', 'IMPORTACIONES',
    'EXPORTACIONES', 'PLANEACIÓN', 'PRESUPUESTOS', 'PAGOS', 'COBRANZA',
    'VENTAS CONSULTA', 'COMPRAS CONSULTA', 'INVENTARIOS CONSULTA',
    'SOLO LECTURA',
  ];
  return nombres.map((nombre, indice) => ({
    id: indice + 1,
    clave: 1001 + indice,
    nombre,
    status: (indice + 1) % 7 === 0 ? ('I' as const) : ('A' as const),
  }));
}
