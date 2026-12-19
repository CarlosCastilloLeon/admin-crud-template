import { Component, effect, input, model, output } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { CatalogoGuardar, CatalogoItem, CatalogoStatus } from './catalogo.model';

/**
 * Alta/edición de un registro de catálogo.
 * No guarda por sí mismo: emite `guardar` y el padre llama al servicio;
 * así, si el servidor rechaza (p. ej. clave duplicada), el diálogo
 * permanece abierto con los datos capturados.
 */
@Component({
  selector: 'app-catalogo-form-dialog',
  imports: [ReactiveFormsModule, Dialog, Button, InputText, Select],
  template: `
    <p-dialog
      [header]="item() ? 'Editar registro' : 'Nuevo registro'"
      [(visible)]="visible"
      [modal]="true"
      [style]="{ width: 'min(28rem, 92vw)' }"
      [draggable]="false"
    >
      <form [formGroup]="form" (ngSubmit)="enviar()" class="form">
        <label>
          <span>Clave *</span>
          <input
            pInputText
            formControlName="clave"
            placeholder="Ej. DEP-009"
            autocomplete="off"
            [invalid]="campoInvalido('clave')"
          />
          @if (campoInvalido('clave')) {
            <small class="error">La clave es requerida (3 a 20 caracteres).</small>
          }
        </label>

        <label>
          <span>Descripción *</span>
          <input
            pInputText
            formControlName="descripcion"
            placeholder="Descripción del registro"
            autocomplete="off"
            [invalid]="campoInvalido('descripcion')"
          />
          @if (campoInvalido('descripcion')) {
            <small class="error">La descripción es requerida.</small>
          }
        </label>

        <label>
          <span>Status</span>
          <p-select
            formControlName="status"
            [options]="opcionesStatus"
            optionLabel="etiqueta"
            optionValue="valor"
            [style]="{ width: '100%' }"
          />
        </label>

        <footer>
          <p-button
            label="Cancelar"
            severity="secondary"
            [text]="true"
            type="button"
            (onClick)="visible.set(false)"
          />
          <p-button label="Guardar" icon="pi pi-check" type="submit" [loading]="guardando()" />
        </footer>
      </form>
    </p-dialog>
  `,
  styles: `
    .form { display: flex; flex-direction: column; gap: 1rem; padding-top: .5rem; }
    label { display: flex; flex-direction: column; gap: .4rem; font-weight: 600; }
    label input { width: 100%; }
    .error { color: var(--p-red-600); font-weight: 400; }
    footer { display: flex; justify-content: flex-end; gap: .5rem; margin-top: .5rem; }
  `,
})
export class CatalogoFormDialog {
  readonly visible = model(false);
  readonly item = input<CatalogoItem | null>(null);
  readonly guardando = input(false);
  readonly guardar = output<CatalogoGuardar>();

  protected readonly opcionesStatus: { etiqueta: string; valor: CatalogoStatus }[] = [
    { etiqueta: 'Activo', valor: 'ACTIVO' },
    { etiqueta: 'Inactivo', valor: 'INACTIVO' },
  ];

  protected readonly form = new FormGroup({
    clave: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(20)],
    }),
    descripcion: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    status: new FormControl<CatalogoStatus>('ACTIVO', { nonNullable: true }),
  });

  constructor() {
    // Precarga al abrir: registro a editar o formulario limpio para alta.
    effect(() => {
      if (!this.visible()) return;
      const item = this.item();
      this.form.reset({
        clave: item?.clave ?? '',
        descripcion: item?.descripcion ?? '',
        status: item?.status ?? 'ACTIVO',
      });
    });
  }

  protected campoInvalido(campo: 'clave' | 'descripcion'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardar.emit(this.form.getRawValue());
  }
}
