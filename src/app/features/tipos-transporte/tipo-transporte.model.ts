import { PageQuery } from '../../core/page.model';

/** Status guardable. El valor 'T' (todos) solo existe en el filtro. */
export type TipoTransporteStatus = 'A' | 'I';

export interface TipoTransporte {
  id: number;
  clave: number;
  descripcion: string;
  status: TipoTransporteStatus;
}

export interface TipoTransporteFiltros {
  /** Texto de dígitos; '' = sin filtro. */
  clave: string;
  descripcion: string;
  /** 'T' = todos. */
  status: TipoTransporteStatus | 'T';
}

/** Payload de POST /api/catalogos/tiposTransporte/getAllDataPagination. */
export interface TipoTransporteQuery extends PageQuery {
  filters: TipoTransporteFiltros;
}

/** Payload de create (sin id) y base de update (con id). */
export interface TipoTransporteGuardar {
  clave: number;
  descripcion: string;
  status: TipoTransporteStatus;
}

export interface TipoTransporteActualizar extends TipoTransporteGuardar {
  id: number;
}

export interface LovOption {
  label: string;
  value: string;
}
