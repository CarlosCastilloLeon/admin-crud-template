# Especificación de CRUD — Marcas autos

Documento que Alfred entrega a mf para pedir la creación de un CRUD nuevo,
exportado desde el panel CREAR CRUD de admin-crud-template.

- **Skill a usar:** `generar-crud-angular-primeng`
  (`~/workspace/custom-skills/generar-crud-angular-primeng/SKILL.md`)
- **Definición máquina:** `crud-definition-marcas-autos.json` (reconstruida desde este documento, sin JSON adjunto)
- **Proyecto destino:** `admin-crud-template`, Angular 21 + PrimeNG
- **Entrega:** archivos nuevos en rama + Pull Request, sin merge directo

## CRUD

- Nombre: `marcas-autos` · Entidad: `marca-auto` · Título: Marcas autos
- Ruta: `marcas-autos` (ajustada al generar: la exportada, `catalogos`, ya existe) · Icono de menú: `pi pi-list`
- Identidad: `id`, generada por el servidor, no editable
- Baja: lógica por status, nunca borrado físico

## Filtros

| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe |
|---|---|---|---|---|---|---|---|---|---|---|---|
| clave | number | Clave | text | Y |  | N | Only Numbers |  |  | 10 |  |
| descripcion | string | Descripción | text | Y |  | N | UpperCase |  |  | 25 |  |
| status | string | Status | select/dropdown | Y | T | N |  |  |  |  |  |
| modelo | string | Modelo | text | Y |  | N |  |  |  |  |  |

## CRUD

| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe | Editable | LOV | PopUp |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| clave | number | Clave | text | Y |  | N | Only Numbers |  |  | 10 |  | Y |  |  |
| descripcion | string | Descripción | text | Y |  | N | UpperCase |  |  | 25 |  | Y |  |  |
| status | string | Status | select/dropdown | Y | A | N |  |  |  |  |  | Y | getStatus() |  |
| modelo | string | Modelo | text | Y |  | N |  |  |  |  |  | Y |  |  |

Secciones por campo (filtro/tabla/formulario), ordenable y visible van en
el JSON máquina (`inFilter`, `inGrid`, `inForm`, `sortable`, `visible`).

## Endpoints

Todos POST, servicio mock con forma de API. Contratos completos en la
skill, `references/contratos-endpoints.md`.

| Name | Type | URL | Payload | Response |
|---|---|---|---|---|
| getAllDataPagination | POST | `/api/catalogos/marcasAutos/getAllDataPagination` | `{"filters":{"clave":"","descripcion":"","status":"T","modelo":""},"page":0,"size":10,"sortField":"clave","sortDirection":"asc"}` | `{"content":[{"id":1,"clave":1001,"descripcion":"NISSAN","status":"A","modelo":"Versa"}],"totalElements":1,"totalPages":1,"page":0,"size":10}` |
| getDataById | POST | `/api/catalogos/marcasAutos/getDataById` | `{"id":1}` | `{"id":1,"clave":1001,"descripcion":"NISSAN","status":"A","modelo":"Versa"}` |
| create | POST | `/api/catalogos/marcasAutos/create` | `{"clave":1009,"descripcion":"BYD","status":"A","modelo":"Dolphin Mini"}` | `{"id":57,"clave":1009,"descripcion":"BYD","status":"A","modelo":"Dolphin Mini"}` |
| update | POST | `/api/catalogos/marcasAutos/update` | `{"id":1,"clave":1001,"descripcion":"NISSAN","status":"A","modelo":"Versa"}` | `{"id":1,"clave":1001,"descripcion":"NISSAN","status":"A","modelo":"Versa"}` |
| delete | POST | `/api/catalogos/marcasAutos/delete` | `{"id":1}` | `{"id":1,"clave":1001,"descripcion":"NISSAN","status":"I","modelo":"Versa"}` |

## Export

Export Excel: **Y** · Export PDF: **N**. En cliente, sobre los registros
filtrados, no solo la página visible.

## Archivos que se crearían

- `src/app/features/marcas-autos/marca-auto.model.ts` — interfaces del registro,
  filtros, consulta y guardar.
- `src/app/features/marcas-autos/marca-auto-mock.service.ts` — servicio mock con
  los cinco endpoints POST y las LOV como métodos del servicio.
- `src/app/features/marcas-autos/marcas-autos-page.ts` con `.html` y `.scss` —
  filtros, tabla lazy PrimeNG, orden, paginación, acciones y export.
- `src/app/features/marcas-autos/marca-auto-form-dialog.ts` — alta y edición con
  validaciones derivadas de los metadatos.
- `src/app/features/marcas-autos/marca-auto-mock.service.spec.ts` — tests del
  servicio.
- Directivas compartidas si faltan en `src/app/shared/` (Only Numbers,
  UpperCase), una sola vez y reutilizables.
- Ruta lazy `marcas-autos` en `src/app/app.routes.ts` y entrada Marcas autos en
  el menú del layout.

## Checklist de aceptación

- [ ] La pantalla abre desde el menú y la ruta es lazy.
- [ ] Los filtros definidos filtran en el mock, con búsqueda de texto sin
      mayúsculas ni acentos.
- [ ] La tabla ordena por las columnas ordenables y pagina 10/20/50 sin
      perder filtros.
- [ ] Alta y edición validan requeridos y máximos, y un valor de solo
      espacios no pasa como válido.
- [ ] La baja respeta el modo definido y los errores del servicio se
      muestran con su razón, conservando lo capturado.
- [ ] Export Excel/PDF según flags, sobre los registros filtrados.
- [ ] Tests y build pasan, y la entrega va en rama + Pull Request.

## Ajustes al generar

- Ruta `catalogos` ya existía: se usó `marcas-autos`. Entidad `catalogo`
  se renombró a `MarcaAuto` para no confundirse con Catálogos.
- Endpoints bajo `/api/catalogos/marcasAutos/` para no chocar con Catálogos.
- `modelo` requerido sin directiva ni máximo: se valida requerido y
  solo-espacios inválido, se conserva tal cual recortado.
