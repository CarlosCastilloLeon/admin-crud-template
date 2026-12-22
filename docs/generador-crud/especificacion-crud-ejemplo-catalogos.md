# Especificación de CRUD — Catálogos (ejemplo)

Documento que Alfred entrega a mf para pedir la creación de un CRUD nuevo.
Este es el ejemplo generado desde el CRUD Catálogos existente y sirve como
plantilla: el panel CREAR CRUD exportará exactamente este documento más su
JSON máquina.

- **Skill a usar:** `generar-crud-angular-primeng`
  (`~/workspace/custom-skills/generar-crud-angular-primeng/SKILL.md`)
- **Definición máquina:** `crud-definition-ejemplo-catalogos.json`
- **Proyecto destino:** `admin-crud-template`, Angular 21 + PrimeNG
- **Entrega:** archivos nuevos en rama + Pull Request, sin merge directo

## CRUD

- Nombre: `catalogos` · Entidad: `catalogo` · Título: Catálogos
- Ruta: `catalogos` · Icono de menú: `pi pi-list`
- Identidad: `id`, generada por el servidor, no editable
- Baja: lógica por status, nunca borrado físico

## Filtros

| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe |
|---|---|---|---|---|---|---|---|---|---|---|---|
| clave | number | Clave | text | Y | | N | Only Numbers | | | 10 | |
| descripcion | string | Descripción | text | Y | | N | UpperCase | | | 25 | |
| status | string | Status | select/dropdown | Y | T | N | | | | | |

## CRUD

| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe | Editable | LOV | PopUp |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| clave | number | Clave | text | Y | | N | Only Numbers | | | 10 | | Y | | |
| descripcion | string | Descripción | text | Y | | N | UpperCase | | | 25 | | Y | | |
| status | string | Status | select/dropdown | Y | A | N | | | | | | Y | getStatus() | |

Los tres campos van en filtro, tabla y formulario, son ordenables y
visibles. El default de status es `T` (todos) en filtro y `A` (activo) en
formulario.

## Endpoints

Todos POST, servicio mock con forma de API. Contratos completos en la
skill, `references/contratos-endpoints.md`.

| Name | Type | Payload | Response |
|---|---|---|---|
| getAllDataPagination | POST | `{ filters: { clave, descripcion, status }, page, size, sortField, sortDirection }` | `{ content, totalElements, totalPages, page, size }` |
| getDataById | POST | `{ id }` | Registro completo |
| create | POST | `{ clave, descripcion, status }` | 201, registro con `id` |
| update | POST | `{ id, clave, descripcion, status }` | Registro actualizado |
| delete | POST | `{ id }` | Registro con status `I`, baja lógica |

Ejemplo de llamada paginada:

```json
{
  "filters": { "clave": "", "descripcion": "", "status": "T" },
  "page": 0,
  "size": 10,
  "sortField": "clave",
  "sortDirection": "asc"
}
```

LOV `getStatus()` devuelve `[{ label: "Activo", value: "A" },
{ label: "Inactivo", value: "I" }]`. La opción Todos `T` la agrega la
pantalla solo en el filtro.

## Export

Export Excel: **Y** · Export PDF: **N**. En cliente, sobre los registros
filtrados, no solo la página visible.

## Archivos que se crearían

- `src/app/features/catalogos/catalogo.model.ts` — interfaces del registro,
  filtros, consulta y guardar.
- `src/app/features/catalogos/catalogo-mock.service.ts` — servicio mock con
  los cinco endpoints POST y la LOV `getStatus()`.
- `src/app/features/catalogos/catalogos-page.ts` con `.html` y `.scss` —
  filtros, tabla lazy PrimeNG, orden, paginación, acciones y export Excel.
- `src/app/features/catalogos/catalogo-form-dialog.ts` — alta y edición con
  validaciones derivadas de los metadatos.
- `src/app/features/catalogos/catalogo-mock.service.spec.ts` — tests del
  servicio.
- Directivas compartidas si faltan: `src/app/shared/only-numbers.directive.ts`
  y `src/app/shared/upper-case.directive.ts`.
- Ruta lazy `catalogos` en `src/app/app.routes.ts` y entrada Catálogos en
  el menú del layout.

## Checklist de aceptación

- [ ] La pantalla abre desde el menú y la ruta es lazy.
- [ ] Los filtros clave, descripción y status filtran en el mock, con
      búsqueda de texto sin mayúsculas ni acentos.
- [ ] La tabla ordena por las columnas ordenables y pagina 10/20/50 sin
      perder filtros.
- [ ] Alta y edición validan requeridos y máximos de caracteres, y un valor
      de solo espacios no pasa como válido.
- [ ] Clave duplicada se rechaza con error específico y el diálogo queda
      abierto con lo capturado.
- [ ] La baja es lógica: el registro queda inactivo y se puede reactivar.
- [ ] Export Excel descarga los registros filtrados.
- [ ] Tests y build pasan, y la entrega va en rama + Pull Request.

## Validación contra el CRUD Catálogos existente

Pasada de verificación de la skill contra el código actual en
`src/app/features/catalogos/`. La estructura mapea 1:1 y las diferencias
son de contrato y reglas, no de forma:

| Definición | Código actual | Estado |
|---|---|---|
| Carpeta, model, servicio, página y diálogo propios | `catalogo.model.ts`, `catalogo-mock.service.ts`, `catalogos-page.*`, `catalogo-form-dialog.ts` | Coincide |
| Ruta lazy y menú Catálogos `pi pi-list` | `app.routes.ts` y menú del layout | Coincide |
| Filtros clave, descripción y status | Formulario de filtros y `CatalogoFiltros` | Coincide |
| Consulta paginada con orden en el mock | `listar(query)` con `Page<CatalogoItem>` | Coincide en forma |
| Alta, edición y baja lógica por status | `crear`, `actualizar`, `cambiarStatus` | Coincide |
| Endpoints POST getAllDataPagination, getDataById, create, update, delete | El mock simula GET lista, POST crear, PUT actualizar y PATCH status, sin getDataById ni delete | **Diferencia**: el contrato nuevo unifica todo en POST con esos nombres |
| clave number, Only Numbers, máx. 10 | clave es string tipo `DEP-001`, sin directiva, validación 3 a 20 caracteres | **Diferencia**: el ejemplo de Alfred define clave numérica |
| descripcion UpperCase, máx. 25 | Sin directiva, máximo 120, solo se recortan espacios | **Diferencia** |
| status `A`/`I`, filtro `T`, LOV `getStatus()` | Status `ACTIVO`/`INACTIVO`, filtro vacío para todos, opciones fijas duplicadas en página y diálogo | **Diferencia**: falta mover la LOV al servicio |
| Export Excel Y | No hay exportación todavía | **Diferencia**: entra con el generador |
| Validación que rechaza solo espacios | Preparada en un parche sin aplicar | La skill ya la exige como regla del patrón, sin tocar `main` en esta fase |

Conclusión: la definición describe el mismo CRUD y la misma arquitectura.
Generar desde ella produciría el mismo esqueleto de archivos, con el
contrato POST nuevo, directivas, LOV en el servicio y export Excel.
