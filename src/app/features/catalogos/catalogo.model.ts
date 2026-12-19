import { PageQuery } from '../../core/page.model';

export type CatalogoStatus = 'ACTIVO' | 'INACTIVO';

export interface CatalogoItem {
  id: number;
  clave: string;
  descripcion: string;
  status: CatalogoStatus;
}

export interface CatalogoFiltros {
  clave: string;
  descripcion: string;
  /** '' = todos. */
  status: CatalogoStatus | '';
}

/** Consulta completa de la pantalla: filtros + paginación + orden. */
export interface CatalogoQuery extends PageQuery {
  filtros: CatalogoFiltros;
}

export interface CatalogoGuardar {
  clave: string;
  descripcion: string;
  status: CatalogoStatus;
}
