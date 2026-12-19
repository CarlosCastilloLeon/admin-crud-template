import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { switchMap, tap } from 'rxjs';
import { Page } from '../../core/page.model';
import { PageHeader } from '../../shared/page-header';
import { CatalogoFormDialog } from './catalogo-form-dialog';
import { CatalogoMockService } from './catalogo-mock.service';
import {
  CatalogoGuardar,
  CatalogoItem,
  CatalogoQuery,
  CatalogoStatus,
} from './catalogo.model';

/**
 * Primer CRUD de la plantilla: clave + descripción + status.
 *
 * Patrón de pantalla (reutilizar en futuros CRUDs):
 * - `query` es la única fuente de verdad: filtros + página + tamaño + orden.
 * - Los datos se derivan de `query` con toObservable + switchMap, que
 *   cancela la petición anterior si la consulta cambia antes de responder.
 * - La tabla PrimeNG trabaja en modo lazy: solo emite eventos y pinta
 *   la página que devuelve el servicio; filtrar/ordenar/paginar es del
 *   "servidor" (hoy mock, mañana la API).
 * - Las acciones (crear/editar/status) llaman al servicio y refrescan
 *   la consulta actual incrementando `refresco`.
 */
@Component({
  selector: 'app-catalogos-page',
  imports: [
    ReactiveFormsModule,
    PageHeader,
    CatalogoFormDialog,
    TableModule,
    Button,
    InputText,
    Select,
    Tag,
  ],
  templateUrl: './catalogos-page.html',
  styleUrl: './catalogos-page.scss',
})
export class CatalogosPage {
  private readonly servicio = inject(CatalogoMockService);
  private readonly mensajes = inject(MessageService);
  private readonly confirmacion = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly filtrosForm = new FormGroup({
    clave: new FormControl('', { nonNullable: true }),
    descripcion: new FormControl('', { nonNullable: true }),
    status: new FormControl<CatalogoStatus | ''>('', { nonNullable: true }),
  });

  protected readonly opcionesStatus = [
    { etiqueta: 'Todos', valor: '' },
    { etiqueta: 'Activo', valor: 'ACTIVO' },
    { etiqueta: 'Inactivo', valor: 'INACTIVO' },
  ];

  protected readonly query = signal<CatalogoQuery>({
    filtros: { clave: '', descripcion: '', status: '' },
    page: 0,
    size: 10,
    sortField: 'clave',
    sortDirection: 'asc',
  });

  private readonly refresco = signal(0);
  protected readonly cargando = signal(false);
  protected readonly resultado = signal<Page<CatalogoItem>>({
    content: [],
    totalElements: 0,
    totalPages: 1,
    page: 0,
    size: 10,
  });

  protected readonly primerRegistro = computed(
    () => this.resultado().page * this.resultado().size,
  );

  protected readonly dialogoVisible = signal(false);
  protected readonly itemEditando = signal<CatalogoItem | null>(null);
  protected readonly guardando = signal(false);

  constructor() {
    const consulta$ = toObservable(
      computed(() => ({ query: this.query(), refresco: this.refresco() })),
    );

    consulta$
      .pipe(
        tap(() => this.cargando.set(true)),
        switchMap(({ query }) => this.servicio.listar(query)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (pagina) => {
          this.resultado.set(pagina);
          this.cargando.set(false);
        },
        error: () => {
          this.cargando.set(false);
          this.mensajes.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los registros.',
          });
        },
      });
  }

  protected buscar(): void {
    this.query.update((query) => ({
      ...query,
      filtros: this.filtrosForm.getRawValue(),
      page: 0,
    }));
  }

  protected limpiar(): void {
    this.filtrosForm.reset({ clave: '', descripcion: '', status: '' });
    this.buscar();
  }

  /** Evento lazy de PrimeNG: cambio de página, tamaño u orden. */
  protected alCargarLazy(evento: TableLazyLoadEvent): void {
    const size = evento.rows ?? this.query().size;
    const page = Math.floor((evento.first ?? 0) / size);
    const sortField = (evento.sortField as string) || 'clave';
    const sortDirection = evento.sortOrder === -1 ? 'desc' : 'asc';

    const actual = this.query();
    if (
      actual.page === page &&
      actual.size === size &&
      actual.sortField === sortField &&
      actual.sortDirection === sortDirection
    ) {
      return; // Evita recargar cuando el evento repite el estado actual.
    }
    this.query.update((query) => ({ ...query, page, size, sortField, sortDirection }));
  }

  protected nuevo(): void {
    this.itemEditando.set(null);
    this.dialogoVisible.set(true);
  }

  protected editar(item: CatalogoItem): void {
    this.itemEditando.set(item);
    this.dialogoVisible.set(true);
  }

  protected guardar(datos: CatalogoGuardar): void {
    const item = this.itemEditando();
    this.guardando.set(true);

    const operacion = item
      ? this.servicio.actualizar(item.id, datos)
      : this.servicio.crear(datos);

    operacion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.guardando.set(false);
        this.dialogoVisible.set(false);
        this.mensajes.add({
          severity: 'success',
          summary: item ? 'Registro actualizado' : 'Registro creado',
          detail: `Clave ${datos.clave.trim().toUpperCase()} guardada correctamente.`,
        });
        this.refresco.update((valor) => valor + 1);
      },
      error: (error: Error) => {
        this.guardando.set(false);
        this.mensajes.add({
          severity: 'error',
          summary: 'No se pudo guardar',
          detail: error.message,
        });
      },
    });
  }

  protected confirmarCambioStatus(item: CatalogoItem): void {
    const activar = item.status === 'INACTIVO';
    this.confirmacion.confirm({
      header: activar ? 'Activar registro' : 'Desactivar registro',
      message: activar
        ? `¿Activar el registro ${item.clave}?`
        : `¿Desactivar el registro ${item.clave}? Es una baja lógica, el registro se conserva.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: activar ? 'Activar' : 'Desactivar',
      rejectLabel: 'Cancelar',
      accept: () => this.cambiarStatus(item, activar ? 'ACTIVO' : 'INACTIVO'),
    });
  }

  private cambiarStatus(item: CatalogoItem, status: CatalogoStatus): void {
    this.servicio
      .cambiarStatus(item.id, status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.mensajes.add({
            severity: 'success',
            summary: status === 'ACTIVO' ? 'Registro activado' : 'Registro desactivado',
            detail: `Clave ${item.clave}.`,
          });
          this.refresco.update((valor) => valor + 1);
        },
        error: () =>
          this.mensajes.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cambiar el status.',
          }),
      });
  }
}
