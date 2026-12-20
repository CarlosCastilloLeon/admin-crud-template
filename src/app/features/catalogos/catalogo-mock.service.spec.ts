import { firstValueFrom } from 'rxjs';
import { CatalogoMockService } from './catalogo-mock.service';
import { CatalogoQuery } from './catalogo.model';

const consultaBase: CatalogoQuery = {
  filtros: { clave: '', descripcion: '', status: '' },
  page: 0,
  size: 10,
  sortField: 'clave',
  sortDirection: 'asc',
};

describe('CatalogoMockService', () => {
  it('pagina en el servidor mock y devuelve el total', async () => {
    const servicio = new CatalogoMockService();
    const pagina = await firstValueFrom(servicio.listar(consultaBase));

    expect(pagina.content).toHaveLength(10);
    expect(pagina.totalElements).toBeGreaterThan(40);
    expect(pagina.totalPages).toBe(Math.ceil(pagina.totalElements / 10));
  });

  it('filtra por clave y status', async () => {
    const servicio = new CatalogoMockService();
    const pagina = await firstValueFrom(
      servicio.listar({
        ...consultaBase,
        filtros: { clave: 'DEP', descripcion: '', status: 'ACTIVO' },
      }),
    );

    expect(pagina.content.length).toBeGreaterThan(0);
    expect(
      pagina.content.every(
        (item) => item.clave.startsWith('DEP') && item.status === 'ACTIVO',
      ),
    ).toBe(true);
  });

  it('filtra por descripción sin acentos', async () => {
    const servicio = new CatalogoMockService();
    const pagina = await firstValueFrom(
      servicio.listar({
        ...consultaBase,
        filtros: { clave: '', descripcion: 'logistica', status: '' },
      }),
    );

    expect(pagina.content.map((item) => item.descripcion)).toContain('Logística');
  });

  it('rechaza una clave duplicada', async () => {
    const servicio = new CatalogoMockService();
    await expect(
      firstValueFrom(
        servicio.crear({ clave: 'DEP-001', descripcion: 'Duplicado', status: 'ACTIVO' }),
      ),
    ).rejects.toThrow(/ya existe/);
  });
});
