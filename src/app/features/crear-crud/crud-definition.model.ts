/**
 * Definición máquina de un CRUD: el mismo esquema que exporta este panel
 * y que consume la skill `generar-crud-angular-primeng`.
 * Ver docs/generador-crud/ y la skill en custom-skills.
 */
export type TipoDato = 'string' | 'number' | 'boolean' | 'date';
export type TipoInput =
  | 'text'
  | 'number'
  | 'select'
  | 'date'
  | 'checkbox'
  | 'switch'
  | 'textarea'
  | 'popup';

export interface PopupConfig {
  title: string;
  columns: string[];
  searchMethod: string;
  targetProperty: string;
}

export interface CampoCrud {
  property: string;
  type: TipoDato;
  label: string;
  inputType: TipoInput;
  required: boolean;
  default: unknown;
  defaultFilter: unknown;
  disabled: boolean;
  directive: string | null;
  min: number | null;
  max: number | null;
  maxLength: number | null;
  pipe: string | null;
  editable: boolean;
  lov: string | null;
  popup: PopupConfig | null;
  inFilter: boolean;
  inGrid: boolean;
  inForm: boolean;
  sortable: boolean;
  visible: boolean;
}

export interface EndpointCrud {
  name: string;
  method: 'POST';
  url: string;
  payload: unknown;
  response: unknown;
}

export interface CrudDefinition {
  crud: {
    name: string;
    entity: string;
    title: string;
    route: string;
    menuIcon: string;
    idProperty: string;
    deleteMode: 'logical' | 'physical';
  };
  fields: CampoCrud[];
  endpoints: EndpointCrud[];
  export: { excel: boolean; pdf: boolean };
}

export function campoVacio(): CampoCrud {
  return {
    property: '',
    type: 'string',
    label: '',
    inputType: 'text',
    required: false,
    default: null,
    defaultFilter: null,
    disabled: false,
    directive: null,
    min: null,
    max: null,
    maxLength: null,
    pipe: null,
    editable: true,
    lov: null,
    popup: null,
    inFilter: true,
    inGrid: true,
    inForm: true,
    sortable: true,
    visible: true,
  };
}

export function endpointsPorDefecto(nombreCrud: string): EndpointCrud[] {
  const base = `/api/${nombreCrud || 'crud'}`;
  return [
    'getAllDataPagination',
    'getDataById',
    'create',
    'update',
    'delete',
  ].map((name) => ({
    name,
    method: 'POST' as const,
    url: `${base}/${name}`,
    payload: {},
    response: {},
  }));
}

/** Ejemplo Catálogos: el mismo de crud-definition-ejemplo-catalogos.json. */
export function definicionEjemplo(): CrudDefinition {
  return {
    crud: {
      name: 'catalogos',
      entity: 'catalogo',
      title: 'Catálogos',
      route: 'catalogos',
      menuIcon: 'pi pi-list',
      idProperty: 'id',
      deleteMode: 'logical',
    },
    fields: [
      {
        ...campoVacio(),
        property: 'clave',
        type: 'number',
        label: 'Clave',
        inputType: 'text',
        required: true,
        directive: 'onlyNumbers',
        maxLength: 10,
      },
      {
        ...campoVacio(),
        property: 'descripcion',
        type: 'string',
        label: 'Descripción',
        inputType: 'text',
        required: true,
        directive: 'upperCase',
        maxLength: 25,
      },
      {
        ...campoVacio(),
        property: 'status',
        type: 'string',
        label: 'Status',
        inputType: 'select',
        required: true,
        default: 'A',
        defaultFilter: 'T',
        lov: 'getStatus',
      },
    ],
    endpoints: [
      {
        name: 'getAllDataPagination',
        method: 'POST',
        url: '/api/catalogos/getAllDataPagination',
        payload: {
          filters: { clave: '', descripcion: '', status: 'T' },
          page: 0,
          size: 10,
          sortField: 'clave',
          sortDirection: 'asc',
        },
        response: {
          content: [{ id: 1, clave: 1001, descripcion: 'VENTAS', status: 'A' }],
          totalElements: 1,
          totalPages: 1,
          page: 0,
          size: 10,
        },
      },
      {
        name: 'getDataById',
        method: 'POST',
        url: '/api/catalogos/getDataById',
        payload: { id: 1 },
        response: { id: 1, clave: 1001, descripcion: 'VENTAS', status: 'A' },
      },
      {
        name: 'create',
        method: 'POST',
        url: '/api/catalogos/create',
        payload: { clave: 1009, descripcion: 'MANTENIMIENTO', status: 'A' },
        response: { id: 57, clave: 1009, descripcion: 'MANTENIMIENTO', status: 'A' },
      },
      {
        name: 'update',
        method: 'POST',
        url: '/api/catalogos/update',
        payload: { id: 1, clave: 1001, descripcion: 'VENTAS', status: 'A' },
        response: { id: 1, clave: 1001, descripcion: 'VENTAS', status: 'A' },
      },
      {
        name: 'delete',
        method: 'POST',
        url: '/api/catalogos/delete',
        payload: { id: 1 },
        response: { id: 1, clave: 1001, descripcion: 'VENTAS', status: 'I' },
      },
    ],
    export: { excel: true, pdf: false },
  };
}

export function definicionEnBlanco(): CrudDefinition {
  return {
    crud: {
      name: '',
      entity: '',
      title: '',
      route: '',
      menuIcon: 'pi pi-table',
      idProperty: 'id',
      deleteMode: 'logical',
    },
    fields: [campoVacio()],
    endpoints: endpointsPorDefecto(''),
    export: { excel: true, pdf: false },
  };
}
