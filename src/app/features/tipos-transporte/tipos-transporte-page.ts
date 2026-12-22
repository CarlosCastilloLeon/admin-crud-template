import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { switchMap, tap } from 'rxjs';
import { Page } from '../../core/page.model';
import { OnlyNumbers } from '../../shared/only-numbers.directive';
import { PageHeader } from '../../shared/page-header';
import { UpperCase } from '../../shared/upper-case.directive';
import { TipoTransporteFormDialog } from './tipo-transporte-form-dialog';
import { TipoTransporteMockService } from './tipo-transporte-mock.service';
import {
  LovOption,
  TipoTransporte,
  TipoTransporteGuardar,
  TipoTransporteQuery,
  TipoTransporteStatus,
} from './tipo-transporte.model';

/**
 * CRUD Tipos Transporte, generado con la skill generar-crud-angular-primeng
 * desde la especificación exportada del panel CREAR CRUD.
 * Patrón de pantalla de la plantilla: `query` signal único, datos derivados
 * con toObservable + switchMap y tabla PrimeNG en modo lazy.
 */
@Component({
  selector: 'app-tipos-transporte-page',
  imports: [
    ReactiveFormsModule,
    PageHeader,
    TipoTransporteFormDialog,
    TableModule,
    Button,
    InputText,
    Select,
    Tag,
    OnlyNumbers,
    UpperCase,
  ],
  templateUrl: './tipos-transporte-page.html',
  styleUrl: './tipos-transporte-page.scss',
})
export class TiposTransportePage {
  private readonly servicio = inject(TipoTransporteMockService);
  private readonly mensajes = inject(MessageService);
  private readonly confirmacion = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly filtrosForm = new FormGroup({
    clave: new FormControl('', { nonNullable: true }),
    descripcion: new FormControl('', { nonNullable: true }),
    status: new FormControl<TipoTransporteStatus | 'T'>('T', { nonNullable: true }),
  });

  /** Opciones de la LOV getStatus(); el filtro agrega Todos ('T'). */
  protected readonly opcionesStatus = signal<LovOption[]>([]);
  protected readonly opcionesStatusFiltro = computed<LovOption[]>(() => [
    { label: 'Todos', value: 'T' },
    ...this.opcionesStatus(),
  ]);

  protected readonly query = signal<TipoTransporteQuery>({
    filters: { clave: '', descripcion: '', status: 'T' },
    page: 0,
    size: 10,
    sortField: 'clave',
    sortDirection: 'asc',
  });

  private readonly refresco = signal(0);
  protected readonly cargando = signal(false);
  protected readonly exportando = signal(false);
  protected readonly resultado = signal<Page<TipoTransporte>>({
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
  protected readonly itemEditando = signal<TipoTransporte | null>(null);
  protected readonly guardando = signal(false);

  constructor() {
    this.servicio
      .getStatus()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (opciones) => this.opcionesStatus.set(opciones),
        error: () =>
          this.mensajes.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cargar la lista de status.',
          }),
      });

    const consulta$ = toObservable(
      computed(() => ({ query: this.query(), refresco: this.refresco() })),
    );

    consulta$
      .pipe(
        tap(() => this.cargando.set(true)),
        switchMap(({ query }) => this.servicio.getAllDataPagination(query)),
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
      filters: this.filtrosForm.getRawValue(),
      page: 0,
    }));
  }

  protected limpiar(): void {
    this.filtrosForm.reset({ clave: '', descripcion: '', status: 'T' });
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
      return;
    }
    this.query.update((query) => ({ ...query, page, size, sortField, sortDirection }));
  }

  protected nuevo(): void {
    this.itemEditando.set(null);
    this.dialogoVisible.set(true);
  }

  /** Editar precarga con getDataById, como manda el contrato. */
  protected editar(item: TipoTransporte): void {
    this.servicio
      .getDataById({ id: item.id })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (registro) => {
          this.itemEditando.set(registro);
          this.dialogoVisible.set(true);
        },
        error: (error: Error) =>
          this.mensajes.add({
            severity: 'error',
            summary: 'No se pudo cargar el registro',
            detail: error.message,
          }),
      });
  }

  protected guardar(datos: TipoTransporteGuardar): void {
    const item = this.itemEditando();
    this.guardando.set(true);

    const operacion = item
      ? this.servicio.update({ id: item.id, ...datos })
      : this.servicio.create(datos);

    operacion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.guardando.set(false);
        this.dialogoVisible.set(false);
        this.mensajes.add({
          severity: 'success',
          summary: item ? 'Registro actualizado' : 'Registro creado',
          detail: `Clave ${datos.clave} guardada correctamente.`,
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

  protected confirmarCambioStatus(item: TipoTransporte): void {
    const activar = item.status === 'I';
    this.confirmacion.confirm({
      header: activar ? 'Activar registro' : 'Desactivar registro',
      message: activar
        ? `¿Activar el registro ${item.clave}?`
        : `¿Desactivar el registro ${item.clave}? Es una baja lógica, el registro se conserva.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: activar ? 'Activar' : 'Desactivar',
      rejectLabel: 'Cancelar',
      accept: () => this.cambiarStatus(item, activar),
    });
  }

  private cambiarStatus(item: TipoTransporte, activar: boolean): void {
    // Desactivar usa el endpoint delete (baja lógica); reactivar usa update.
    const operacion = activar
      ? this.servicio.update({
          id: item.id,
          clave: item.clave,
          descripcion: item.descripcion,
          status: 'A',
        })
      : this.servicio.delete({ id: item.id });

    operacion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.mensajes.add({
          severity: 'success',
          summary: activar ? 'Registro activado' : 'Registro desactivado',
          detail: `Clave ${item.clave}.`,
        });
        this.refresco.update((valor) => valor + 1);
      },
      error: (error: Error) =>
        this.mensajes.add({
          severity: 'error',
          summary: 'Error',
          detail: error.message,
        }),
    });
  }

  /**
   * Export Excel en cliente sobre todos los registros filtrados.
   * Genera SpreadsheetML (.xls) sin dependencias; Excel lo abre nativo.
   */
  protected exportarExcel(): void {
    const query = this.query();
    this.exportando.set(true);
    this.servicio
      .getAllDataPagination({
        ...query,
        page: 0,
        size: Math.max(this.resultado().totalElements, 1),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (pagina) => {
          this.exportando.set(false);
          descargarExcel(pagina.content);
          this.mensajes.add({
            severity: 'success',
            summary: 'Exportación lista',
            detail: `${pagina.totalElements} registro(s) exportados a Excel.`,
          });
        },
        error: () => {
          this.exportando.set(false);
          this.mensajes.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo exportar a Excel.',
          });
        },
      });
  }
}

function escaparXml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function descargarExcel(items: TipoTransporte[]): void {
  const filas = items
    .map(
      (item) =>
        `<Row><Cell><Data ss:Type="Number">${item.clave}</Data></Cell>` +
        `<Cell><Data ss:Type="String">${escaparXml(item.descripcion)}</Data></Cell>` +
        `<Cell><Data ss:Type="String">${item.status === 'A' ? 'Activo' : 'Inactivo'}</Data></Cell></Row>`,
    )
    .join('');
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<?mso-application progid="Excel.Sheet"?>\n` +
    `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ` +
    `xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">` +
    `<Worksheet ss:Name="Tipos Transporte"><Table>` +
    `<Row><Cell><Data ss:Type="String">Clave</Data></Cell>` +
    `<Cell><Data ss:Type="String">Descripción</Data></Cell>` +
    `<Cell><Data ss:Type="String">Status</Data></Cell></Row>` +
    `${filas}</Table></Worksheet></Workbook>`;

  const blob = new Blob(['\ufeff', xml], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'tipos-transporte.xls';
  enlace.click();
  URL.revokeObjectURL(url);
}
