import { firstValueFrom } from 'rxjs';
import { UsuarioMockService } from './usuario-mock.service';
import { UsuarioCrear, UsuarioQuery } from './usuario.model';

const consultaBase: UsuarioQuery = {
  filters: { clave: '', nombre: '', status: 'T' },
  page: 0,
  size: 10,
  sortField: 'clave',
  sortDirection: 'asc',
};

describe('UsuarioMockService', () => {
  it('pagina en el servidor mock y devuelve el total', async () => {
    const servicio = new UsuarioMockService();
    const pagina = await firstValueFrom(servicio.getAllDataPagination(consultaBase));

    expect(pagina.content).toHaveLength(10);
    expect(pagina.totalElements).toBe(36);
    expect(pagina.totalPages).toBe(4);
    expect(pagina.content[0].clave).toBe(1001);
    expect(pagina.content[0].nombre).toBe('ADMINISTRADOR');
  });

  it('filtra por clave, nombre sin acentos y status', async () => {
    const servicio = new UsuarioMockService();

    const porClave = await firstValueFrom(
      servicio.getAllDataPagination({
        ...consultaBase,
        filters: { clave: '1008', nombre: '', status: 'T' },
      }),
    );
    expect(porClave.content.map((item) => item.nombre)).toEqual(['LOGÍSTICA']);

    const porNombre = await firstValueFrom(
      servicio.getAllDataPagination({
        ...consultaBase,
        filters: { clave: '', nombre: 'logistica', status: 'T' },
      }),
    );
    expect(porNombre.content.map((item) => item.nombre)).toContain('LOGÍSTICA');

    const porNombreAcentuado = await firstValueFrom(
      servicio.getAllDataPagination({
        ...consultaBase,
        filters: { clave: '', nombre: 'tesoreria', status: 'T' },
      }),
    );
    expect(porNombreAcentuado.content.map((item) => item.nombre)).toContain('TESORERÍA');

    const porStatus = await firstValueFrom(
      servicio.getAllDataPagination({
        ...consultaBase,
        filters: { clave: '', nombre: '', status: 'I' },
      }),
    );
    expect(porStatus.content.length).toBeGreaterThan(0);
    expect(porStatus.content.every((item) => item.status === 'I')).toBe(true);
  });

  it('ordena por clave descendente y por nombre', async () => {
    const servicio = new UsuarioMockService();
    const descendente = await firstValueFrom(
      servicio.getAllDataPagination({ ...consultaBase, sortDirection: 'desc' }),
    );
    const claves = descendente.content.map((item) => item.clave);
    expect(claves).toEqual([...claves].sort((a, b) => b - a));
    expect(claves[0]).toBe(1036);

    const porNombre = await firstValueFrom(
      servicio.getAllDataPagination({ ...consultaBase, sortField: 'nombre' }),
    );
    expect(porNombre.content[0].nombre).toBe('ADMINISTRADOR');
  });

  it('getStatus devuelve la LOV A/I sin el Todos de filtro', async () => {
    const servicio = new UsuarioMockService();
    const opciones = await firstValueFrom(servicio.getStatus());
    expect(opciones).toEqual([
      { label: 'Activo', value: 'A' },
      { label: 'Inactivo', value: 'I' },
    ]);
  });

  it('crea generando la clave consecutiva y normalizando el nombre', async () => {
    const servicio = new UsuarioMockService();
    const primero = await firstValueFrom(
      servicio.create({ nombre: '  nuevo permiso ', status: 'A' }),
    );
    expect(primero.id).toBeGreaterThan(0);
    expect(primero.clave).toBe(1037);
    expect(primero.nombre).toBe('NUEVO PERMISO');

    // Una clave enviada por el cliente se ignora: manda la consecutiva.
    const segundo = await firstValueFrom(
      servicio.create({
        nombre: 'OTRO PERMISO',
        status: 'A',
        clave: 9999,
      } as unknown as UsuarioCrear),
    );
    expect(segundo.clave).toBe(1038);
    expect(segundo.id).not.toBe(primero.id);
  });

  it('rechaza nombre de solo espacios, mayor a 25 caracteres y status inválido', async () => {
    const servicio = new UsuarioMockService();
    await expect(
      firstValueFrom(servicio.create({ nombre: '   ', status: 'A' })),
    ).rejects.toThrow(/nombre es requerido/);
    await expect(
      firstValueFrom(servicio.create({ nombre: 'X'.repeat(26), status: 'A' })),
    ).rejects.toThrow(/25/);
    await expect(
      firstValueFrom(
        servicio.create({ nombre: 'VALIDO', status: 'T' } as unknown as UsuarioCrear),
      ),
    ).rejects.toThrow(/status debe ser/);
  });

  it('getDataById, update sin cambiar la clave y delete lógico', async () => {
    const servicio = new UsuarioMockService();
    const registro = await firstValueFrom(servicio.getDataById({ id: 1 }));
    expect(registro.clave).toBe(1001);
    expect(registro.nombre).toBe('ADMINISTRADOR');

    const actualizado = await firstValueFrom(
      servicio.update({ id: 1, clave: 1001, nombre: 'administrador general', status: 'A' }),
    );
    expect(actualizado.nombre).toBe('ADMINISTRADOR GENERAL');
    expect(actualizado.clave).toBe(1001);

    await expect(
      firstValueFrom(
        servicio.update({ id: 1, clave: 2001, nombre: 'ADMINISTRADOR', status: 'A' }),
      ),
    ).rejects.toThrow(/no se puede modificar/);

    const baja = await firstValueFrom(servicio.delete({ id: 1 }));
    expect(baja.status).toBe('I');
    const sigueExistiendo = await firstValueFrom(servicio.getDataById({ id: 1 }));
    expect(sigueExistiendo.status).toBe('I');

    await expect(
      firstValueFrom(servicio.getDataById({ id: 99999 })),
    ).rejects.toThrow(/No existe/);
  });
});
