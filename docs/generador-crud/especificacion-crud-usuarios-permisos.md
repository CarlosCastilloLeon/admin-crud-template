# Especificación de CRUD — Permisos

Documento que Alfred entrega a mf para pedir la creación de un CRUD nuevo,
exportado desde el panel CREAR CRUD de admin-crud-template.

- **Skill a usar:** `generar-crud-angular-primeng`
  (`~/workspace/custom-skills/generar-crud-angular-primeng/SKILL.md`)
- **Definición máquina:** `crud-definition-usuarios-permisos.json` (reconstruida desde este documento, sin JSON adjunto)
- **Proyecto destino:** `admin-crud-template`, Angular 21 + PrimeNG
- **Entrega:** archivos nuevos en rama + Pull Request, sin merge directo

## CRUD

- Nombre: `usuarios` · Entidad: `usuario` · Título: Permisos
- Ruta: `usuarios` · Icono de menú: `pi pi-list`
- Identidad: `id`, generada por el servidor, no editable
- Baja: lógica por status, nunca borrado físico

## Filtros

| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe |
|---|---|---|---|---|---|---|---|---|---|---|---|
| clave | number | Clave | text | Y |  | N | Only Numbers |  |  | 10 |  |
| nombre | string | Nombre | text | Y |  | N | UpperCase |  |  | 25 |  |
| status | string | Status | select/dropdown | Y | T | N |  |  |  |  |  |

## CRUD

| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe | Editable | LOV | PopUp |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| clave | number | Clave | text | Y |  | Y | Only Numbers |  |  | 10 |  | N |  |  |
| nombre | string | Nombre | text | Y |  | N | UpperCase |  |  | 25 |  | Y |  |  |
| status | string | Status | select/dropdown | Y | A | N |  |  |  |  |  | Y | getStatus() |  |

Secciones por campo (filtro/tabla/formulario), ordenable y visible van en
el JSON máquina (`inFilter`, `inGrid`, `inForm`, `sortable`, `visible`).

## Endpoints

Todos POST, servicio mock con forma de API. Contratos completos en la
skill, `references/contratos-endpoints.md`.

| Name | Type | URL | Payload | Response |
|---|---|---|---|---|
| getAllDataPagination | POST | `/api/usuarios/getAllDataPagination` | `{"filters":{"clave":"","nombre":"","status":"T"},"page":0,"size":10,"sortField":"clave","sortDirection":"asc"}` | `{"content":[{"id":1,"clave":1001,"nombre":"ADMINISTRADOR","status":"A"}],"totalElements":1,"totalPages":1,"page":0,"size":10}` |
| getDataById | POST | `/api/usuarios/getDataById` | `{"id":1}` | `{"id":1,"clave":1001,"nombre":"ADMINISTRADOR","status":"A"}` |
| create | POST | `/api/usuarios/create` | `{"nombre":"NUEVO PERMISO","status":"A"}` | `{"id":37,"clave":1037,"nombre":"NUEVO PERMISO","status":"A"}` |
| update | POST | `/api/usuarios/update` | `{"id":1,"clave":1001,"nombre":"ADMINISTRADOR","status":"A"}` | `{"id":1,"clave":1001,"nombre":"ADMINISTRADOR","status":"A"}` |
| delete | POST | `/api/usuarios/delete` | `{"id":1}` | `{"id":1,"clave":1001,"nombre":"ADMINISTRADOR","status":"I"}` |

## Export

Export Excel: **Y** · Export PDF: **N**. En cliente, sobre los registros
filtrados, no solo la página visible.

## Archivos que se crearían

- `src/app/features/usuarios/usuario.model.ts` — interfaces del registro,
  filtros, consulta y guardar.
- `src/app/features/usuarios/usuario-mock.service.ts` — servicio mock con
  los cinco endpoints POST y las LOV como métodos del servicio.
- `src/app/features/usuarios/usuarios-page.ts` con `.html` y `.scss` —
  filtros, tabla lazy PrimeNG, orden, paginación, acciones y export.
- `src/app/features/usuarios/usuario-form-dialog.ts` — alta y edición con
  validaciones derivadas de los metadatos.
- `src/app/features/usuarios/usuario-mock.service.spec.ts` — tests del
  servicio.
- Directivas compartidas si faltan en `src/app/shared/` (Only Numbers,
  UpperCase), una sola vez y reutilizables.
- Ruta lazy `usuarios` en `src/app/app.routes.ts` y entrada Permisos en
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

- Título exportado `permisos` con minúscula: se usó `Permisos` en menú y
  pantalla; etiqueta exportada `nombre`: se usó `Nombre`.
- Endpoints exportados bajo `/api/catalogos/...` heredados del ejemplo:
  se generaron bajo `/api/usuarios/...` y los payloads/respuestas usan
  `nombre` en vez de `descripcion`.
- Clave con Disabled Y: en el formulario va deshabilitada (vacía al crear,
  con su valor al editar) y el servidor genera la clave consecutiva al
  crear, por lo que `create` recibe `{nombre, status}` sin clave (una
  clave enviada se ignora) y la devuelve en la respuesta. Su Editable
  exportado Y quedó en N, porque una clave generada no se edita; `update`
  la recibe con su valor actual y rechaza cambiarla. En filtros la clave
  va habilitada (Disabled N) para poder buscar por ella.
- Sin JSON máquina adjunto en la exportación: la definición se reconstruyó
  desde este documento en `crud-definition-usuarios-permisos.json`, con
  `inFilter`/`inGrid`/`inForm`/`sortable`/`visible` en verdadero para los
  tres campos.
