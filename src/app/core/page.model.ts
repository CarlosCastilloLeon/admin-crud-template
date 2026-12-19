/**
 * Contrato de paginación offset/limit compartido por todos los CRUDs.
 * Tiene la misma forma que un `Page<T>` de Spring Data, para que el mock
 * se pueda sustituir por la API real sin tocar las pantallas.
 */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  /** Página actual, base 0. */
  page: number;
  size: number;
}

export type SortDirection = 'asc' | 'desc';

export interface PageQuery {
  page: number;
  size: number;
  sortField: string;
  sortDirection: SortDirection;
}
