import { firstValueFrom } from 'rxjs';
import { MarcaAutoMockService } from './marca-auto-mock.service';
import { MarcaAutoQuery } from './marca-auto.model';

const consultaBase: MarcaAutoQuery = {
  filters: { clave: '', descripcion: '', status: 'T', modelo: '' },
  page: 0,
  size: 10,
  sortField: 'clave',
  sortDirection: 'asc',
};

describe('MarcaAutoMockService', () => {
  it('pagina en el servidor mock y devuelve el total', async () => {
    const servicio = new MarcaAutoMockService();
    const pagina = await firstValueFrom(servicio.getAllDataPagination(consultaBase));

    expect(pagina.content).toHaveLength(10);
    expect(pagina.totalElements).toBeGreaterThan(30);
    expect(pagina.totalPages).toBe(Math.ceil(pagina.totalElements / 10));
    expect(pagina.content[0].clave).toBe(1001);
  });

  it('filtra por descripción, modelo sin acentos y status', async () => {
    const servicio = new MarcaAutoMockService();

    const porDescripcion = await firstValueFrom(
      servicio.getAllDataPagination({
        ...consultaBase,
        filters: { clave: '', descripcion: 'nissan', status: 'T', modelo: '' },
      }),
    );
    expect(porDescripcion.content.map((item) => item.descripcion)).toContain('NISSAN');

    const porModelo = await firstValueFrom(
      servicio.getAllDataPagination({
        ...consultaBase,
        filters: { clave: '', descripcion: '', status: 'T', modelo: 'leon' },
      }),
    );
    expect(porModelo.content.map((item) => item.modelo)).toContain('León');

    const porStatus = await firstValueFrom(
      servicio.getAllDataPagination({
        ...consultaBase,
        filters: { clave: '', descripcion: '', status: 'I', modelo: '' },
      }),
    );
    expect(porStatus.content.length).toBeGreaterThan(0);
    expect(porStatus.content.every((item) => item.status === 'I')).toBe(true);
  });

  it('ordena por clave descendente', async () => {
    const servicio = new MarcaAutoMockService();
    const pagina = await firstValueFrom(
      servicio.getAllDataPagination({ ...consultaBase, sortDirection: 'desc' }),
    );
    const claves = pagina.content.map((item) => item.clave);
    expect(claves).toEqual([...claves].sort((a, b) => b - a));
  });

  it('getStatus devuelve la LOV A/I sin el Todos de filtro', async () => {
    const servicio = new MarcaAutoMockService();
    const opciones = await firstValueFrom(servicio.getStatus());
    expect(opciones).toEqual([
      { label: 'Activo', value: 'A' },
      { label: 'Inactivo', value: 'I' },
    ]);
  });

  it('crea normalizando descripción a mayúsculas y rechaza clave duplicada', async () => {
    const servicio = new MarcaAutoMockService();
    const creado = await firstValueFrom(
      servicio.create({ clave: 2001, descripcion: '  byd ', status: 'A', modelo: '  Dolphin Mini ' }),
    );
    expect(creado.id).toBeGreaterThan(0);
    expect(creado.descripcion).toBe('BYD');
    expect(creado.modelo).toBe('Dolphin Mini');

    await expect(
      firstValueFrom(
        servicio.create({ clave: 1001, descripcion: 'DUPLICADO', status: 'A', modelo: 'X' }),
      ),
    ).rejects.toThrow(/ya existe/);
  });

  it('rechaza descripción de solo espacios y mayor a 25 caracteres', async () => {
    const servicio = new MarcaAutoMockService();
    await expect(
      firstValueFrom(
        servicio.create({ clave: 2002, descripcion: '   ', status: 'A', modelo: 'X' }),
      ),
    ).rejects.toThrow(/requerida/);
    await expect(
      firstValueFrom(
        servicio.create({
          clave: 2003,
          descripcion: 'X'.repeat(26),
          status: 'A',
          modelo: 'X',
        }),
      ),
    ).rejects.toThrow(/25/);
  });

  it('rechaza modelo de solo espacios', async () => {
    const servicio = new MarcaAutoMockService();
    await expect(
      firstValueFrom(
        servicio.create({ clave: 2004, descripcion: 'BYD', status: 'A', modelo: '   ' }),
      ),
    ).rejects.toThrow(/modelo es requerido/);
  });

  it('getDataById, update y delete lógico', async () => {
    const servicio = new MarcaAutoMockService();
    const registro = await firstValueFrom(servicio.getDataById({ id: 1 }));
    expect(registro.clave).toBe(1001);

    const actualizado = await firstValueFrom(
      servicio.update({ id: 1, clave: 1001, descripcion: 'NISSAN', status: 'A', modelo: 'Versa Sense' }),
    );
    expect(actualizado.modelo).toBe('Versa Sense');

    const baja = await firstValueFrom(servicio.delete({ id: 1 }));
    expect(baja.status).toBe('I');
    const sigueExistiendo = await firstValueFrom(servicio.getDataById({ id: 1 }));
    expect(sigueExistiendo.status).toBe('I');

    await expect(
      firstValueFrom(servicio.getDataById({ id: 99999 })),
    ).rejects.toThrow(/No existe/);
  });
});
