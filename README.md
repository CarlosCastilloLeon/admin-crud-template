# Plantilla Admin CRUD — Angular + PrimeNG

Plantilla genérica y reutilizable para aplicaciones administrativas estilo
catálogo / consulta / reportes. Incluye el shell administrativo completo
(topbar + sidebar colapsable) y el primer CRUD funcional con datos mock:
**clave + descripción + status**.

## Versiones elegidas y por qué

| Pieza | Versión | Motivo |
|---|---|---|
| Angular | 21.2.x | Objetivo mínimo pedido. Standalone, Signals y zoneless por defecto. |
| PrimeNG | 21.1.10 | Última de la línea 21; sus `peerDependencies` en npm piden `@angular/core ^21.0.7`, así que **sí soporta Angular 21** y no hizo falta bajar a Angular 20. |
| @primeuix/themes | 2.0.3 | Tema **Aura** (libre, MIT) acorde a PrimeNG 21. |
| PrimeIcons | 8.1.x | Iconos libres de PrimeNG. |
| TypeScript | ~5.9 | La que pide Angular 21. |

Solo se usan componentes PrimeNG open source (MIT): Table, Paginator,
Dialog, Toast, ConfirmDialog, Select, Tag, Avatar, Card, Button,
InputText. Nada premium (sin Sakai ni PrimeBlocks): el layout es propio.

> Nota de instalación: usa **npm 11 o superior**. Con npm 10.9 la
> instalación de las dependencias de test (Vitest) falla con un error
> interno de npm (`Cannot read properties of null (reading 'edgesOut')`).

## Cómo correr

```bash
npm install
npm start
```

Abre http://localhost:4200/ — entras directo al shell con usuario demo
(no hay login todavía) y el módulo **Catálogos** en el menú lateral.

```bash
npm run build   # compilación de producción en dist/
npm test        # tests unitarios (Vitest)
```

## Qué incluye

- **Layout admin** (`src/app/layout/`): topbar con hamburguesa + logo a la
  izquierda y usuario logueado a la derecha (menú con cerrar sesión demo);
  sidebar colapsable a solo iconos (estado en signal, persistido en
  localStorage) y en móvil como overlay; área central con `router-outlet`.
- **CRUD Catálogos** (`src/app/features/catalogos/`), cargado lazy:
  - Filtros por clave, descripción y status (Todos/Activo/Inactivo),
    con Buscar/Limpiar.
  - Tabla PrimeNG en modo **lazy**: ordenamiento por columna con icono
    sort y paginación (10/20/50) resueltos en el "servidor" mock.
  - Alta/edición en Dialog con Reactive Forms tipados y validación;
    la clave debe ser única (el mock rechaza duplicados con error claro
    y el diálogo permanece abierto).
  - **Baja lógica**: activar/desactivar con ConfirmDialog, sin borrado físico.
  - Toast de éxito/error, loading en tabla y estado vacío.
  - 56 registros semilla deterministas para paginar/filtrar/ordenar.
- **Panel CREAR CRUD** (`src/app/features/crear-crud/`, ruta `/crear-crud`):
  diseñador de definiciones de CRUD nuevos. Edita datos generales, campos
  con todos sus metadatos, endpoints POST y exportación, con vista previa
  en vivo y validación de la definición. Exporta `crud-definition.json` y
  `especificacion-crud.md`, que son el documento que se entrega a mf para
  generar el código con la skill `generar-crud-angular-primeng` (ver
  `docs/generador-crud/`). El panel no genera archivos desde el navegador;
  guarda el borrador en localStorage.
- **CRUD Tipos Transporte** (`src/app/features/tipos-transporte/`, ruta
  `/tipos-transporte`): primer CRUD generado con la skill
  `generar-crud-angular-primeng` desde una especificación exportada del
  panel (ver `docs/generador-crud/especificacion-crud-tipos-transporte.md`).
  Clave numérica con directiva Only Numbers (máx. 10), descripción UpperCase
  (máx. 25), status A/I desde la LOV `getStatus()` del servicio, cinco
  endpoints POST mock bajo `/api/catalogos/tiposTransporte/`, baja lógica y
  **Export Excel en cliente** sobre los registros filtrados (SpreadsheetML
  `.xls`, sin dependencias nuevas). Las directivas compartidas viven en
  `src/app/shared/only-numbers.directive.ts` y `upper-case.directive.ts`.
- **CRUD Marcas autos** (`src/app/features/marcas-autos/`, ruta
  `/marcas-autos`): segundo CRUD generado con la skill
  `generar-crud-angular-primeng` desde una especificación exportada del
  panel (ver `docs/generador-crud/especificacion-crud-marcas-autos.md`).
  Clave numérica Only Numbers (máx. 10), descripción UpperCase (máx. 25),
  status A/I desde la LOV `getStatus()`, modelo texto libre requerido sin
  directiva ni máximo, cinco endpoints POST mock bajo
  `/api/catalogos/marcasAutos/`, baja lógica y **Export Excel en cliente**
  sobre los registros filtrados.
- **CRUD Permisos** (`src/app/features/usuarios/`, ruta `/usuarios`):
  tercer CRUD generado con la skill `generar-crud-angular-primeng` desde
  una especificación exportada del panel (ver
  `docs/generador-crud/especificacion-crud-usuarios-permisos.md`). Clave
  numérica Only Numbers (máx. 10) **Disabled** en el formulario: la genera
  el servidor de forma consecutiva al crear (el payload de `create` va sin
  clave) y en filtros sí se captura para buscar por ella. Nombre UpperCase
  (máx. 25), status A/I desde la LOV `getStatus()`, cinco endpoints POST
  mock bajo `/api/usuarios/`, baja lógica y **Export Excel en cliente**
  sobre los registros filtrados.
- **Inicio** con acceso a los módulos.

## Qué es mock y cómo se conecta el backend real

Todo el dato vive en `CatalogoMockService`, que simula latencia y tiene
**la misma forma que la API real**. El contrato pensado (tipo Spring Data):

```
GET    /api/catalogos?clave=&descripcion=&status=ACTIVO&page=0&size=20&sort=clave,asc
       → { content: [...], totalElements, totalPages, page, size }
POST   /api/catalogos                 { clave, descripcion, status }
PUT    /api/catalogos/{id}            { clave, descripcion, status }
PATCH  /api/catalogos/{id}/status     { status }
```

Para conectar el backend: crea `CatalogoApiService` con `HttpClient`
(ya está provisto con `withFetch()` en `app.config.ts`) implementando las
mismas firmas (`listar/crear/actualizar/cambiarStatus` devolviendo
`Observable<Page<CatalogoItem>>`, etc.) y cambia el servicio inyectado en
la pantalla. La pantalla no se toca. La unicidad de clave la debe validar
el servidor (responder 409 si choca); el front ya muestra ese error.

El usuario del shell también es demo (`core/auth.service.ts`): al existir
login real, ese servicio pasa a consumir el endpoint de perfil (`/me`) y
el logout invalida la sesión en servidor.

## Patrón de pantalla CRUD (la plantilla para los siguientes)

1. **`query` es la única fuente de verdad**: un `signal` con
   filtros + página + tamaño + orden.
2. Los datos se derivan de `query` con `toObservable` + `switchMap`
   (cancela la petición anterior si la consulta cambia). Se eligió este
   patrón frente a `httpResource` porque hoy los datos son mock y el
   servicio devuelve `Observable`; al pasar a HTTP se puede migrar a
   `httpResource` sin cambiar el estado de la pantalla.
3. La tabla PrimeNG trabaja en **modo lazy**: emite `onLazyLoad` y pinta
   la página recibida. Filtrar, ordenar y paginar es responsabilidad del
   servidor, nunca del cliente.
4. Las acciones llaman al servicio y refrescan la consulta actual
   (signal `refresco`), con Toast de resultado.
5. El diálogo de formulario no guarda por sí mismo: emite `guardar` y el
   padre decide; si el servidor rechaza, el diálogo sigue abierto.

## Cómo crear el siguiente CRUD

1. Crea `src/app/features/<modulo>/` con `<modulo>.model.ts`,
   `<modulo>-mock.service.ts` (o `-api.service.ts`), `<modulo>-page.ts/html/scss`
   y `<modulo>-form-dialog.ts`, copiando la estructura de `catalogos/`.
2. Define el modelo y su `Query` extendiendo `PageQuery`
   (`src/app/core/page.model.ts`).
3. Registra la ruta lazy en `app.routes.ts` dentro del shell.
4. Agrega la entrada al menú en `layout/admin-layout.ts`.
5. Ajusta filtros, columnas y campos del formulario. El resto del patrón
   (query signal, lazy load, Toast, ConfirmDialog, baja lógica) se repite.

Principio: genérico por composición, no un mega-componente CRUD
configurable. Lo común se extrae a `shared/` cuando exista el segundo
CRUD y haya evidencia real de qué se repite.

## Estructura

```
src/app/
  core/       # Page/PageQuery, LayoutService, AuthService (demo)
  shared/     # PageHeader y futuras piezas reutilizables de UI
  layout/     # AdminLayout: topbar + sidebar + outlet, Toast, ConfirmDialog
  features/
    inicio/     # pantalla de inicio (lazy)
    catalogos/  # primer CRUD clave+descripción+status (lazy)
  app.routes.ts
  app.config.ts
```

## Decisiones

- **Paginación offset/limit** (`page` + `size`): permite saltar páginas,
  ordenar por columnas y mostrar el total, que es lo que espera un admin.
  Cursor/keyset es mejor para feeds infinitos enormes, pero no permite
  saltar a una página ni mostrar total sin consultas extra.
- **Zoneless**: Angular 21 lo trae por defecto y PrimeNG 21 lo soporta;
  se declara explícito con `provideZonelessChangeDetection()`. Todo el
  estado de pantalla vive en Signals, así que no se depende de zone.js.
- **Baja lógica** en catálogos: desactivar conserva el registro y su
  historial; el borrado físico solo si el negocio lo pide explícitamente.
- **Presupuesto de bundle inicial** subido a 800 kB de aviso: PrimeNG +
  tema pesan; los módulos pesados (tabla) ya van en chunks lazy.
- **Estándares modernos**: standalone components, lazy por ruta,
  `input()/output()/model()` sin decoradores, control flow `@if/@for`
  con `track`, `inject()`, Reactive Forms tipados,
  `withComponentInputBinding()` en el router.
