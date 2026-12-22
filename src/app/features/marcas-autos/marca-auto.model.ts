import { PageQuery } from '../../core/page.model';

/** Status guardable. El valor 'T' (todos) solo existe en el filtro. */
export type MarcaAutoStatus = 'A' | 'I';

export interface MarcaAuto {
  id: number;
  clave: number;
  descripcion: string;
  status: MarcaAutoStatus;
  /** Modelo del auto, texto libre requerido, sin directiva ni máximo. */
  modelo: string;
}

export interface MarcaAutoFiltros {
  /** Texto de dígitos; '' = sin filtro. */
  clave: string;
  descripcion: string;
  /** 'T' = todos. */
  status: MarcaAutoStatus | 'T';
  modelo: string;
}

/** Payload de POST /api/catalogos/marcasAutos/getAllDataPagination. */
export interface MarcaAutoQuery extends PageQuery {
  filters: MarcaAutoFiltros;
}

/** Payload de create (sin id) y base de update (con id). */
export interface MarcaAutoGuardar {
  clave: number;
  descripcion: string;
  status: MarcaAutoStatus;
  modelo: string;
}

export interface MarcaAutoActualizar extends MarcaAutoGuardar {
  id: number;
}

export interface LovOption {
  label: string;
  value: string;
}
