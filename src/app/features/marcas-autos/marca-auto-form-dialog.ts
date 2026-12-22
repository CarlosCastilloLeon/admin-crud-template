import { Component, effect, input, model, output } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { OnlyNumbers } from '../../shared/only-numbers.directive';
import { UpperCase } from '../../shared/upper-case.directive';
import {
  LovOption,
  MarcaAuto,
  MarcaAutoGuardar,
  MarcaAutoStatus,
} from './marca-auto.model';

/** Texto requerido medido después de recortar: solo espacios no es válido. */
function requeridoSinEspacios(control: AbstractControl): ValidationErrors | null {
  const valor = String(control.value ?? '').trim();
  return valor ? null : { requerido: true };
}

/**
 * Alta/edición de un marca de auto, generado desde la especificación:
 * clave numérica Only Numbers máx. 10, descripción UpperCase máx. 25 y
 * status desde la LOV getStatus() del servicio y modelo texto libre
 * requerido, sin directiva ni máximo definidos.
 * No guarda por sí mismo: emite `guardar` y el padre llama al servicio;
 * si el servidor rechaza, el diálogo permanece abierto con lo capturado.
 */
@Component({
  selector: 'app-marca-auto-form-dialog',
  imports: [ReactiveFormsModule, Dialog, Button, InputText, Select, OnlyNumbers, UpperCase],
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
            appOnlyNumbers
            formControlName="clave"
            placeholder="Ej. 1009"
            autocomplete="off"
            inputmode="numeric"
            maxlength="10"
            [invalid]="campoInvalido('clave')"
          />
          @if (campoInvalido('clave')) {
            <small class="error">La clave es requerida, solo números, máximo 10 caracteres.</small>
          }
        </label>

        <label>
          <span>Descripción *</span>
          <input
            pInputText
            appUpperCase
            formControlName="descripcion"
            placeholder="Descripción del marca de auto"
            autocomplete="off"
            maxlength="25"
            [invalid]="campoInvalido('descripcion')"
          />
          @if (campoInvalido('descripcion')) {
            <small class="error">La descripción es requerida, máximo 25 caracteres.</small>
          }
        </label>

        <label>
          <span>Status *</span>
          <p-select
            formControlName="status"
            [options]="opcionesStatus()"
            optionLabel="label"
            optionValue="value"
            [style]="{ width: '100%' }"
          />
        </label>

        <label>
          <span>Modelo *</span>
          <input
            pInputText
            formControlName="modelo"
            placeholder="Modelo del auto"
            autocomplete="off"
            [invalid]="campoInvalido('modelo')"
          />
          @if (campoInvalido('modelo')) {
            <small class="error">El modelo es requerido.</small>
          }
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
export class MarcaAutoFormDialog {
  readonly visible = model(false);
  readonly item = input<MarcaAuto | null>(null);
  readonly guardando = input(false);
  /** Opciones de la LOV getStatus(), cargadas por la página desde el servicio. */
  readonly opcionesStatus = input<LovOption[]>([]);
  readonly guardar = output<MarcaAutoGuardar>();

  protected readonly form = new FormGroup({
    clave: new FormControl('', {
      nonNullable: true,
      validators: [requeridoSinEspacios, Validators.pattern(/^\d+$/), Validators.maxLength(10)],
    }),
    descripcion: new FormControl('', {
      nonNullable: true,
      validators: [requeridoSinEspacios, Validators.maxLength(25)],
    }),
    status: new FormControl<MarcaAutoStatus>('A', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    modelo: new FormControl('', {
      nonNullable: true,
      validators: [requeridoSinEspacios],
    }),
  });

  constructor() {
    // Precarga al abrir: registro a editar o formulario limpio para alta.
    effect(() => {
      if (!this.visible()) return;
      const item = this.item();
      this.form.reset({
        clave: item ? String(item.clave) : '',
        descripcion: item?.descripcion ?? '',
        status: item?.status ?? 'A',
        modelo: item?.modelo ?? '',
      });
    });
  }

  protected campoInvalido(campo: 'clave' | 'descripcion' | 'modelo'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const datos = this.form.getRawValue();
    this.guardar.emit({
      clave: Number(datos.clave),
      descripcion: datos.descripcion.trim().toUpperCase(),
      status: datos.status,
      modelo: datos.modelo.trim(),
    });
  }
}
