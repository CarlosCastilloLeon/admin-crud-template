import { PageQuery } from '../../core/page.model';

/** Status guardable. El valor 'T' (todos) solo existe en el filtro. */
export type UsuarioStatus = 'A' | 'I';

export interface Usuario {
  id: number;
  /** Clave de negocio generada por el servidor al crear; no editable. */
  clave: number;
  nombre: string;
  status: UsuarioStatus;
}

export interface UsuarioFiltros {
  /** Texto de dígitos; '' = sin filtro. En filtros la clave sí se captura. */
  clave: string;
  nombre: string;
  /** 'T' = todos. */
  status: UsuarioStatus | 'T';
}

/** Payload de POST /api/usuarios/getAllDataPagination. */
export interface UsuarioQuery extends PageQuery {
  filters: UsuarioFiltros;
}

/**
 * Payload de create: sin clave. La especificación marca la clave como
 * Disabled, así que la genera el servidor de forma consecutiva y la
 * devuelve en la respuesta; si el cliente enviara una, se ignora.
 */
export interface UsuarioCrear {
  nombre: string;
  status: UsuarioStatus;
}

/**
 * Payload de update: id más los campos del formulario. La clave viaja con
 * su valor actual (se muestra deshabilitada) y no puede cambiar.
 */
export interface UsuarioActualizar extends UsuarioCrear {
  id: number;
  clave: number;
}

export interface LovOption {
  label: string;
  value: string;
}
