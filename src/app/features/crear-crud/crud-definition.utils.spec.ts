import { definicionEjemplo } from './crud-definition.model';
import {
  filasEjemplo,
  generarEspecificacion,
  validarDefinicion,
} from './crud-definition.utils';

describe('crud-definition.utils', () => {
  it('el ejemplo Catálogos no se puede exportar como CRUD nuevo sin renombrarlo', () => {
    const errores = validarDefinicion(definicionEjemplo());
    expect(errores.some((e) => e.includes("nombre 'catalogos' ya existe"))).toBe(true);
    expect(errores.some((e) => e.includes("ruta 'catalogos' ya existe"))).toBe(true);
    expect(errores.some((e) => e.includes("entidad 'catalogo' ya existe"))).toBe(true);
  });

  it('una definición renombrada desde el ejemplo es válida', () => {
    const def = definicionEjemplo();
    def.crud.name = 'ordenes-compra';
    def.crud.entity = 'orden-compra';
    def.crud.route = 'ordenes-compra';
    expect(validarDefinicion(def)).toEqual([]);
  });

  it('rechaza reutilizar la ruta y la entidad de un CRUD existente', () => {
    const def = definicionEjemplo();
    def.crud.name = 'marcas-autos-nuevo';
    // ruta 'catalogos' y entidad 'catalogo' quedan del ejemplo, como pasó
    // en las exportaciones reales de Tipos Transporte y Marcas autos.
    const errores = validarDefinicion(def);
    expect(errores.some((e) => e.includes("ruta 'catalogos' ya existe"))).toBe(true);
    expect(errores.some((e) => e.includes("entidad 'catalogo' ya existe"))).toBe(true);
  });

  it('rechaza reutilizar Marcas autos, el CRUD generado más reciente', () => {
    const def = definicionEjemplo();
    def.crud.name = 'marcas-autos';
    def.crud.route = 'marcas-autos';
    def.crud.entity = 'marca-auto';
    const errores = validarDefinicion(def);
    expect(errores.some((e) => e.includes("nombre 'marcas-autos' ya existe"))).toBe(true);
    expect(errores.some((e) => e.includes("ruta 'marcas-autos' ya existe"))).toBe(true);
    expect(errores.some((e) => e.includes("entidad 'marca-auto' ya existe"))).toBe(true);
  });

  it('rechaza reutilizar Permisos (usuarios), el CRUD generado más reciente', () => {
    const def = definicionEjemplo();
    def.crud.name = 'usuarios';
    def.crud.route = 'usuarios';
    def.crud.entity = 'usuario';
    const errores = validarDefinicion(def);
    expect(errores.some((e) => e.includes("nombre 'usuarios' ya existe"))).toBe(true);
    expect(errores.some((e) => e.includes("ruta 'usuarios' ya existe"))).toBe(true);
    expect(errores.some((e) => e.includes("entidad 'usuario' ya existe"))).toBe(true);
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
