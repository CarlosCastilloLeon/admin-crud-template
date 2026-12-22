import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { Page } from '../../core/page.model';
import {
  LovOption,
  MarcaAuto,
  MarcaAutoActualizar,
  MarcaAutoGuardar,
  MarcaAutoQuery,
} from './marca-auto.model';

/** Error con la forma común del contrato: status HTTP, código y campos. */
export class MarcaAutoApiError extends Error {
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
 * CREAR CRUD. Simula los cinco endpoints POST:
 *   POST /api/catalogos/marcasAutos/getAllDataPagination
 *   POST /api/catalogos/marcasAutos/getDataById
 *   POST /api/catalogos/marcasAutos/create
 *   POST /api/catalogos/marcasAutos/update
 *   POST /api/catalogos/marcasAutos/delete  (baja lógica por status)
 *
 * Filtrado, orden y paginación se resuelven aquí (el "servidor"), nunca en
 * la pantalla. Al conectar el backend, se sustituye por HttpClient con las
 * mismas firmas sin tocar las pantallas.
 */
@Injectable({ providedIn: 'root' })
export class MarcaAutoMockService {
  private items: MarcaAuto[] = crearSemilla();
  private siguienteId = this.items.length + 1;

  /** LOV de status: opciones guardables. El 'T' de filtro lo agrega la pantalla. */
  getStatus(): Observable<LovOption[]> {
    return of([
      { label: 'Activo', value: 'A' },
      { label: 'Inactivo', value: 'I' },
    ]).pipe(delay(150));
  }

  getAllDataPagination(
    payload: MarcaAutoQuery,
  ): Observable<Page<MarcaAuto>> {
    const { filters, page, size, sortField, sortDirection } = payload;

    const filtrados = this.items.filter((item) => {
      const coincideClave =
        !filters.clave || String(item.clave).includes(filters.clave.trim());
      const coincideDescripcion =
        !filters.descripcion.trim() ||
        normalizarBusqueda(item.descripcion).includes(
          normalizarBusqueda(filters.descripcion),
        );
      const coincideStatus =
        filters.status === 'T' || item.status === filters.status;
      const coincideModelo =
        !filters.modelo.trim() ||
        normalizarBusqueda(item.modelo).includes(
          normalizarBusqueda(filters.modelo),
        );
      return (
        coincideClave && coincideDescripcion && coincideStatus && coincideModelo
      );
    });

    const factor = sortDirection === 'asc' ? 1 : -1;
    const ordenados = [...filtrados].sort((a, b) => {
      const valorA = a[sortField as keyof MarcaAuto];
      const valorB = b[sortField as keyof MarcaAuto];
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

  getDataById(payload: { id: number }): Observable<MarcaAuto> {
    const item = this.items.find((registro) => registro.id === payload.id);
    if (!item) return this.errorNoEncontrado(payload.id);
    return of({ ...item }).pipe(delay(200));
  }

  create(payload: MarcaAutoGuardar): Observable<MarcaAuto> {
    const error = this.validar(payload);
    if (error) return throwError(() => error).pipe(delay(250));
    const nuevo: MarcaAuto = {
      id: this.siguienteId++,
      ...normalizar(payload),
    };
    this.items = [...this.items, nuevo];
    return of({ ...nuevo }).pipe(delay(250));
  }

  update(payload: MarcaAutoActualizar): Observable<MarcaAuto> {
    const existente = this.items.find((item) => item.id === payload.id);
    if (!existente) return this.errorNoEncontrado(payload.id);
    const error = this.validar(payload, payload.id);
    if (error) return throwError(() => error).pipe(delay(250));
    const { id, ...datos } = payload;
    this.items = this.items.map((item) =>
      item.id === id ? { id, ...normalizar(datos) } : item,
    );
    const actualizado = this.items.find((item) => item.id === id)!;
    return of({ ...actualizado }).pipe(delay(250));
  }

  /** Baja lógica: cambia status a 'I', nunca borra el registro. */
  delete(payload: { id: number }): Observable<MarcaAuto> {
    const existente = this.items.find((item) => item.id === payload.id);
    if (!existente) return this.errorNoEncontrado(payload.id);
    this.items = this.items.map((item) =>
      item.id === payload.id ? { ...item, status: 'I' as const } : item,
    );
    const actualizado = this.items.find((item) => item.id === payload.id)!;
    return of({ ...actualizado }).pipe(delay(250));
  }

  private validar(
    datos: MarcaAutoGuardar,
    excluirId?: number,
  ): MarcaAutoApiError | null {
    if (!Number.isInteger(datos.clave) || datos.clave <= 0) {
      return new MarcaAutoApiError(
        400,
        'VALIDATION_ERROR',
        'La clave es requerida y debe ser un número entero positivo.',
        ['clave'],
      );
    }
    if (String(datos.clave).length > 10) {
      return new MarcaAutoApiError(
        400,
        'VALIDATION_ERROR',
        'La clave admite máximo 10 caracteres.',
        ['clave'],
      );
    }
    if (!datos.descripcion.trim()) {
      return new MarcaAutoApiError(
        400,
        'VALIDATION_ERROR',
        'La descripción es requerida.',
        ['descripcion'],
      );
    }
    if (datos.descripcion.trim().length > 25) {
      return new MarcaAutoApiError(
        400,
        'VALIDATION_ERROR',
        'La descripción admite máximo 25 caracteres.',
        ['descripcion'],
      );
    }
    if (!datos.modelo.trim()) {
      return new MarcaAutoApiError(
        400,
        'VALIDATION_ERROR',
        'El modelo es requerido.',
        ['modelo'],
      );
    }
    if (datos.status !== 'A' && datos.status !== 'I') {
      return new MarcaAutoApiError(
        400,
        'VALIDATION_ERROR',
        'El status debe ser A (activo) o I (inactivo).',
        ['status'],
      );
    }
    const duplicada = this.items.some(
      (item) => item.id !== excluirId && item.clave === datos.clave,
    );
    if (duplicada) {
      return new MarcaAutoApiError(
        409,
        'DUPLICATE_KEY',
        `La clave "${datos.clave}" ya existe.`,
        ['clave'],
      );
    }
    return null;
  }

  private errorNoEncontrado(id: number): Observable<never> {
    return throwError(
      () =>
        new MarcaAutoApiError(
          404,
          'NOT_FOUND',
          `No existe un marca de auto con id ${id}.`,
          ['id'],
        ),
    ).pipe(delay(200));
  }
}

/** Búsqueda sin acentos ni mayúsculas: "furgon" encuentra "FURGÓN". */
function normalizarBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizar(datos: MarcaAutoGuardar): MarcaAutoGuardar {
  return {
    clave: datos.clave,
    descripcion: datos.descripcion.trim().toUpperCase(),
    status: datos.status,
    // Modelo sin directiva ni máximo: se conserva tal cual, solo recortado.
    modelo: datos.modelo.trim(),
  };
}

/** 36 marcas/modelos de autos ficticios para paginar, filtrar y ordenar. */
function crearSemilla(): MarcaAuto[] {
  const registros: Array<[string, string]> = [
    ['NISSAN', 'Versa'], ['NISSAN', 'Sentra'], ['NISSAN', 'March'],
    ['NISSAN', 'Kicks'], ['NISSAN', 'NP300'], ['CHEVROLET', 'Onix'],
    ['CHEVROLET', 'Aveo'], ['CHEVROLET', 'Tracker'],
    ['VOLKSWAGEN', 'Vento'], ['VOLKSWAGEN', 'Virtus'],
    ['VOLKSWAGEN', 'Taos'], ['TOYOTA', 'Yaris'], ['TOYOTA', 'Corolla'],
    ['TOYOTA', 'Hilux'], ['KIA', 'Rio'], ['KIA', 'K3'], ['KIA', 'Seltos'],
    ['HYUNDAI', 'Grand i10'], ['HYUNDAI', 'HB20'], ['HYUNDAI', 'Creta'],
    ['FORD', 'Ranger'], ['FORD', 'Territory'], ['HONDA', 'City'],
    ['HONDA', 'Civic'], ['HONDA', 'CR-V'], ['MAZDA', 'Mazda2'],
    ['MAZDA', 'Mazda3'], ['MAZDA', 'CX-5'], ['RENAULT', 'Kwid'],
    ['RENAULT', 'Duster'], ['SUZUKI', 'Swift'], ['SUZUKI', 'Ignis'],
    ['SUZUKI', 'Vitara'], ['CUPRA', 'León'], ['MG', 'MG5'], ['MG', 'ZS'],
  ];
  return registros.map(([descripcion, modelo], indice) => ({
    id: indice + 1,
    clave: 1001 + indice,
    descripcion,
    status: (indice + 1) % 7 === 0 ? ('I' as const) : ('A' as const),
    modelo,
  }));
}
