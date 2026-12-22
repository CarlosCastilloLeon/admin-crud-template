import { definicionEjemplo } from './crud-definition.model';
import {
  filasEjemplo,
  generarEspecificacion,
  validarDefinicion,
} from './crud-definition.utils';

describe('crud-definition.utils', () => {
  it('el ejemplo Catálogos es una definición válida', () => {
    expect(validarDefinicion(definicionEjemplo())).toEqual([]);
  });

  it('rechaza propiedades duplicadas y select sin LOV', () => {
    const def = definicionEjemplo();
    def.fields[1].property = 'clave';
    def.fields[2].lov = null;
    const errores = validarDefinicion(def);
    expect(errores.some((e) => e.includes('duplicada'))).toBe(true);
    expect(errores.some((e) => e.includes('LOV'))).toBe(true);
  });

  it('genera la especificación con tablas y skill', () => {
    const md = generarEspecificacion(definicionEjemplo());
    expect(md).toContain('generar-crud-angular-primeng');
    expect(md).toContain('## Filtros');
    expect(md).toContain('| status | string | Status | select/dropdown | Y | A |');
    expect(md).toContain('getAllDataPagination');
    expect(md).toContain('Export Excel: **Y**');
  });

  it('genera filas de ejemplo para la vista previa', () => {
    const filas = filasEjemplo(definicionEjemplo());
    expect(filas).toHaveLength(3);
    expect(filas[0]['clave']).toBe('1001');
  });
});
