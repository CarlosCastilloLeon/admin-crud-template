import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { PageHeader } from '../../shared/page-header';
import {
  CampoCrud,
  CrudDefinition,
  campoVacio,
  definicionEjemplo,
  definicionEnBlanco,
} from './crud-definition.model';
import {
  filasEjemplo,
  generarEspecificacion,
  validarDefinicion,
} from './crud-definition.utils';

const CLAVE_BORRADOR = 'crear-crud-borrador';

/**
 * Panel CREAR CRUD: diseña la definición de un CRUD nuevo y exporta el
 * documento de especificación + JSON que consume la skill
 * `generar-crud-angular-primeng`. El panel no genera archivos en el repo
 * desde el navegador: la generación de código la hace mf con la skill.
 */
@Component({
  selector: 'app-crear-crud-page',
  imports: [FormsModule, PageHeader, Button, Checkbox, InputText, Select, Tag],
  templateUrl: './crear-crud-page.html',
  styleUrl: './crear-crud-page.scss',
})
export class CrearCrudPage {
  private readonly mensajes = inject(MessageService);

  protected readonly definicion = signal<CrudDefinition>(this.cargarBorrador());
  protected readonly errores = computed(() => validarDefinicion(this.definicion()));
  protected readonly esValida = computed(() => this.errores().length === 0);
  protected readonly camposFiltro = computed(() =>
    this.definicion().fields.filter((c) => c.inFilter),
  );
  protected readonly camposGrid = computed(() =>
    this.definicion().fields.filter((c) => c.inGrid && c.visible),
  );
  protected readonly camposForm = computed(() =>
    this.definicion().fields.filter((c) => c.inForm),
  );
  protected readonly filas = computed(() => filasEjemplo(this.definicion()));

  protected readonly tipos = ['string', 'number', 'boolean', 'date'].map((v) => ({
    etiqueta: v,
    valor: v,
  }));
  protected readonly inputs = [
    'text',
    'number',
    'select',
    'date',
    'checkbox',
    'switch',
    'textarea',
    'popup',
  ].map((v) => ({ etiqueta: v, valor: v }));
  protected readonly directivas = [
    { etiqueta: '—', valor: '' },
    { etiqueta: 'Only Numbers', valor: 'onlyNumbers' },
    { etiqueta: 'UpperCase', valor: 'upperCase' },
  ];
  protected readonly modosBaja = [
    { etiqueta: 'Lógica por status', valor: 'logical' },
    { etiqueta: 'Física', valor: 'physical' },
  ];

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(this.definicion()));
      } catch {
        // Sin localStorage el panel sigue funcionando, solo no guarda borrador.
      }
    });
  }

  private cargarBorrador(): CrudDefinition {
    try {
      const guardado = localStorage.getItem(CLAVE_BORRADOR);
      if (guardado) return JSON.parse(guardado) as CrudDefinition;
    } catch {
      // Borrador corrupto: se arranca con el ejemplo.
    }
    return definicionEjemplo();
  }

  protected cargarEjemplo(): void {
    this.definicion.set(definicionEjemplo());
  }

  protected empezarEnBlanco(): void {
    this.definicion.set(definicionEnBlanco());
  }

  protected actualizarCrud(clave: keyof CrudDefinition['crud'], valor: string): void {
    this.definicion.update((def) => ({
      ...def,
      crud: { ...def.crud, [clave]: valor },
    }));
  }

  protected actualizarExport(clave: 'excel' | 'pdf', valor: boolean): void {
    this.definicion.update((def) => ({
      ...def,
      export: { ...def.export, [clave]: valor },
    }));
  }

  protected actualizarCampo(indice: number, cambios: Partial<CampoCrud>): void {
    this.definicion.update((def) => ({
      ...def,
      fields: def.fields.map((campo, i) =>
        i === indice ? { ...campo, ...cambios } : campo,
      ),
    }));
  }

  /** Defaults se capturan como texto y se convierten según el tipo. */
  protected actualizarDefault(
    indice: number,
    clave: 'default' | 'defaultFilter',
    texto: string,
  ): void {
    const campo = this.definicion().fields[indice];
    let valor: unknown = texto === '' ? null : texto;
    if (texto !== '' && campo.type === 'number' && !Number.isNaN(Number(texto))) {
      valor = Number(texto);
    }
    if (texto !== '' && campo.type === 'boolean') {
      valor = texto === 'true';
    }
    this.actualizarCampo(indice, { [clave]: valor });
  }

  protected textoDefault(valor: unknown): string {
    return valor === null || valor === undefined ? '' : String(valor);
  }

  protected actualizarPopup(indice: number, metodo: string): void {
    const campo = this.definicion().fields[indice];
    this.actualizarCampo(indice, {
      popup: metodo.trim()
        ? {
            title: campo.label || 'Seleccionar',
            columns: [campo.property],
            searchMethod: metodo.trim(),
            targetProperty: campo.property,
          }
        : null,
    });
  }

  protected agregarCampo(): void {
    this.definicion.update((def) => ({ ...def, fields: [...def.fields, campoVacio()] }));
  }

  protected quitarCampo(indice: number): void {
    this.definicion.update((def) => ({
      ...def,
      fields: def.fields.filter((_, i) => i !== indice),
    }));
  }

  protected moverCampo(indice: number, direccion: -1 | 1): void {
    const destino = indice + direccion;
    this.definicion.update((def) => {
      if (destino < 0 || destino >= def.fields.length) return def;
      const fields = [...def.fields];
      [fields[indice], fields[destino]] = [fields[destino], fields[indice]];
      return { ...def, fields };
    });
  }

  protected actualizarEndpoint(
    indice: number,
    clave: 'name' | 'url',
    valor: string,
  ): void {
    this.definicion.update((def) => ({
      ...def,
      endpoints: def.endpoints.map((endpoint, i) =>
        i === indice ? { ...endpoint, [clave]: valor } : endpoint,
      ),
    }));
  }

  protected importar(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (!archivo) return;
    archivo
      .text()
      .then((texto) => {
        const def = JSON.parse(texto) as CrudDefinition;
        if (!def.crud || !Array.isArray(def.fields) || !Array.isArray(def.endpoints)) {
          throw new Error('formato');
        }
        this.definicion.set(def);
        this.mensajes.add({
          severity: 'success',
          summary: 'Definición importada',
          detail: `Se cargó el CRUD ${def.crud.title || def.crud.name}.`,
        });
      })
      .catch(() =>
        this.mensajes.add({
          severity: 'error',
          summary: 'No se pudo importar',
          detail: 'El archivo no es un JSON de definición válido.',
        }),
      );
  }

  protected exportarJson(): void {
    if (!this.revisarValidez()) return;
    this.descargar(
      'crud-definition.json',
      JSON.stringify(this.definicion(), null, 2),
      'application/json',
    );
  }

  protected exportarDocumento(): void {
    if (!this.revisarValidez()) return;
    this.descargar(
      'especificacion-crud.md',
      generarEspecificacion(this.definicion()),
      'text/markdown',
    );
  }

  private revisarValidez(): boolean {
    if (this.esValida()) return true;
    this.mensajes.add({
      severity: 'warn',
      summary: 'Definición incompleta',
      detail: 'Corrige los errores listados antes de exportar.',
    });
    return false;
  }

  private descargar(nombre: string, contenido: string, tipo: string): void {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    URL.revokeObjectURL(url);
  }
}
