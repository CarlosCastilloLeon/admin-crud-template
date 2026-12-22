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
  Usuario,
  UsuarioCrear,
  UsuarioStatus,
} from './usuario.model';

/** Texto requerido medido después de recortar: solo espacios no es válido. */
function requeridoSinEspacios(control: AbstractControl): ValidationErrors | null {
  const valor = String(control.value ?? '').trim();
  return valor ? null : { requerido: true };
}

/**
 * Alta/edición de un usuario (pantalla Permisos), generado desde la
 * especificación: clave numérica Only Numbers máx. 10 pero Disabled, así
 * que se muestra deshabilitada (vacía al crear, con su valor al editar) y
 * la genera el servidor de forma consecutiva; nombre UpperCase máx. 25 y
 * status desde la LOV getStatus() del servicio.
 * No guarda por sí mismo: emite `guardar` con { nombre, status } y el
 * padre llama al servicio; si el servidor rechaza, el diálogo permanece
 * abierto con lo capturado.
 */
@Component({
  selector: 'app-usuario-form-dialog',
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
          <span>Clave</span>
          <input
            pInputText
            appOnlyNumbers
            formControlName="clave"
            placeholder="Se genera al guardar"
            autocomplete="off"
            inputmode="numeric"
            maxlength="10"
          />
          @if (!item()) {
            <small class="ayuda">La clave se genera automáticamente al guardar.</small>
          }
        </label>

        <label>
          <span>Nombre *</span>
          <input
            pInputText
            appUpperCase
            formControlName="nombre"
            placeholder="Nombre del usuario o permiso"
            autocomplete="off"
            maxlength="25"
            [invalid]="campoInvalido('nombre')"
          />
          @if (campoInvalido('nombre')) {
            <small class="error">El nombre es requerido, máximo 25 caracteres.</small>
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
    .ayuda { color: var(--p-text-muted-color); font-weight: 400; }
    .error { color: var(--p-red-600); font-weight: 400; }
    footer { display: flex; justify-content: flex-end; gap: .5rem; margin-top: .5rem; }
  `,
})
export class UsuarioFormDialog {
  readonly visible = model(false);
  readonly item = input<Usuario | null>(null);
  readonly guardando = input(false);
  /** Opciones de la LOV getStatus(), cargadas por la página desde el servicio. */
  readonly opcionesStatus = input<LovOption[]>([]);
  readonly guardar = output<UsuarioCrear>();

  protected readonly form = new FormGroup({
    // Disabled según la especificación: solo se muestra, nunca se captura.
    clave: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [requeridoSinEspacios, Validators.maxLength(25)],
    }),
    status: new FormControl<UsuarioStatus>('A', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor() {
    // Precarga al abrir: registro a editar o formulario limpio para alta.
    effect(() => {
      if (!this.visible()) return;
      const item = this.item();
      this.form.reset({
        clave: item ? String(item.clave) : '',
        nombre: item?.nombre ?? '',
        status: item?.status ?? 'A',
      });
    });
  }

  protected campoInvalido(campo: 'nombre'): boolean {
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
      nombre: datos.nombre.trim().toUpperCase(),
      status: datos.status,
    });
  }
}
