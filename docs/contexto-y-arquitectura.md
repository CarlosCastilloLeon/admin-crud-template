# Plantilla genérica de CRUDs — Angular + PrimeNG

Documento de contexto y arquitectura inicial. Fecha: 2026-12-18.

## 1. Objetivo

Plantilla genérica y reutilizable para construir aplicaciones administrativas
estilo catálogo / consulta / reportes, donde la unidad básica es el CRUD.
No es una app de negocio concreta: es la base sobre la que se montan módulos.

## 2. Stack y versiones

- **Angular 21** como objetivo (mínimo Angular 21 según Alfred).
  - Si al momento de crear el proyecto PrimeNG aún no publica una versión
    compatible y libre de costo para Angular 21, se baja a **Angular 20**
    con su PrimeNG compatible. La decisión se toma verificando el registro
    de npm (`peerDependencies` de primeng) el día del scaffolding, no por
    suposición.
- **PrimeNG** en su versión open source (MIT). Ojo con el ecosistema:
  PrimeNG core es libre; plantillas premium tipo Sakai/Apollo y PrimeBlocks
  son de pago. Esta plantilla se construye solo con componentes libres:
  Table, Paginator, Dialog, Toast, ConfirmDialog, Menu/PanelMenu, Toolbar,
  InputText, Select, Tag, Button, Skeleton, etc. PrimeIcons y un tema
  (Aura/Lara) también son libres.
- TypeScript estricto, standalone components (sin NgModules), lazy loading
  por ruta con `loadComponent` / `loadChildren`.

## 3. Estándares modernos de Angular que aplicaremos

- **Signals como estado local y de pantalla**: `signal`, `computed`,
  `effect` solo para efectos secundarios (no para derivar estado).
- **Inputs/outputs modernos**: `input()`, `input.required()`, `output()`,
  `model()` para two-way binding donde aplique. Nada de `@Input/@Output`
  decoradores en código nuevo.
- **Control flow nuevo**: `@if`, `@for` (con `track`), `@switch`, `@defer`
  para cargar bajo demanda diálogos o paneles pesados.
- **Inyección con `inject()`** en vez de constructor injection.
- **RxJS solo donde aporta**: flujos de eventos (debounce de filtros,
  cancelación de peticiones con `switchMap`), interop con
  `toSignal` / `toObservable` de `@angular/core/rxjs-interop`.
- **`httpResource` / `resource`** (Angular 19+/20+, estable según versión):
  para lecturas declarativas ligadas a signals de consulta (filtros +
  página + orden). Evaluar su estado de estabilidad en la versión final;
  si aún es experimental, el patrón equivalente es un servicio con
  `signal` de estado + `switchMap`.
- **Formularios**: Reactive Forms tipados (`FormGroup` con controles
  tipados) para alta/edición y filtros. Signal Forms solo si en la versión
  elegida ya es estable; si es experimental, no basar la plantilla en él.
- **Zoneless**: Angular 20+/21 empuja zoneless como camino principal
  (`provideZonelessChangeDetection`). Con Signals + PrimeNG hay que
  verificar compatibilidad de la versión elegida; si PrimeNG la soporta,
  zoneless es la opción moderna. Si da problemas, zone.js y listo: la
  arquitectura con Signals no cambia.
- **Rutas**: `provideRouter` con `withComponentInputBinding` para recibir
  parámetros de ruta como inputs, guards funcionales (`CanActivateFn`).
- **HTTP**: `provideHttpClient(withFetch(), withInterceptors([...]))`,
  interceptores funcionales para auth, errores y loading global.
- **Estilos**: PrimeNG con design tokens del tema; CSS propio mínimo con
  variables, sin pelear contra la librería con `::ng-deep` salvo casos
  puntuales y documentados.

## 4. Layout administrativo (shell)

```
┌────────────────────────────────────────────────┐
│ Topbar: [☰] [Logo empresa]      [Usuario ▾]   │
├──────────┬─────────────────────────────────────┤
│ Sidebar  │  Contenido (router-outlet)         │
│ menú     │  - breadcrumb / título de módulo   │
│ colapsable│  - CRUD / consulta / reporte      │
└──────────┴─────────────────────────────────────┘
```

- **Topbar**: izquierda, botón hamburguesa + logo de la empresa;
  derecha, usuario logueado (avatar/iniciales, nombre, menú con perfil y
  cerrar sesión). Nada más por ahora.
- **Sidebar**: menú de módulos (PrimeNG PanelMenu/Menu o menú propio con
  datos tipados), colapsable a solo iconos con el hamburguesa; en móvil se
  convierte en overlay (Drawer de PrimeNG). Estado colapsado en un
  `signal` del servicio de layout, persistido en localStorage.
- **Contenido**: `router-outlet` con las pantallas; cada módulo es una
  ruta lazy.
- El shell es un componente `AdminLayout` con rutas hijas; login queda
  fuera del shell.

## 5. Primer CRUD: catálogo clave + descripción + status

Modelo base (ejemplo genérico de catálogo):

```ts
interface CatalogoItem {
  id: number;            // o string/UUID según backend
  clave: string;         // única, ordenable, filtrable
  descripcion: string;   // ordenable, filtrable
  status: 'ACTIVO' | 'INACTIVO';
  // auditoría futura: creadoEn, actualizadoEn, creadoPor...
}
```

Pantalla:
- **Filtros**: clave (texto), descripción (texto), status (select
  Todos/Activo/Inactivo). Botones Buscar / Limpiar. Filtros con debounce
  opcional y reflejados en la URL (query params) para poder compartir
  enlaces y que el botón atrás funcione.
- **Tabla PrimeNG (p-table)** en modo **lazy** (server-side):
  columnas Clave, Descripción, Status (Tag verde/gris), Acciones
  (editar, activar/desactivar, eliminar si aplica).
- **Ordenamiento**: por columna con icono sort asc/desc
  (`pSortableColumn` + `p-sortIcon`), resuelto en servidor.
- **Paginación**: paginador PrimeNG conectado al modo lazy.
- **Alta/edición**: Dialog con formulario reactivo validado (clave
  requerida y única — la unicidad la valida el servidor, 409 si choca;
  descripción requerida; status select/toggle).
- **Baja**: en catálogos se prefiere **baja lógica** (status INACTIVO) a
  borrado físico, con ConfirmDialog. Borrado físico solo si el negocio lo
  pide explícitamente.
- **Feedback**: Toast para éxito/error, mensajes de validación en línea,
  Skeleton o loading en tabla mientras carga, estado vacío con mensaje.

## 6. Paginación: recomendación

Pregunta de Alfred: mandar página actual + número de registros, ¿o hay
algo más óptimo?

Hay tres estrategias:

1. **Offset/limit** (`?page=2&size=20` o `?offset=40&limit=20`):
   el servidor salta N filas y trae M. Permite saltar a cualquier página,
   mostrar "página 3 de 12" y total de registros. Es lo que espera un
   paginador clásico de admin (PrimeNG incluido). Costo: con offsets muy
   grandes la base de datos recorre y descarta filas; y si hay altas/bajas
   entre páginas, pueden repetirse u omitirse filas.
2. **Cursor/keyset** (`?cursor=abc&size=20`): el servidor continúa desde
   la última clave vista. Rendimiento constante y estable ante cambios,
   ideal para feeds infinitos y APIs públicas. Contra: no permite saltar
   a la página 7 ni mostrar total de páginas sin consultas extra, y
   complica el ordenamiento arbitrario por columnas.
3. **Traer todo y paginar en cliente**: solo para catálogos chicos y
   estables (cientos de filas). Simple, pero no escala y la plantilla
   debe servir para consultas grandes.

**Recomendación para esta plantilla: offset/limit en servidor**
(página + tamaño), porque:
- Es el contrato natural del paginador de PrimeNG y de los reportes
  administrativos: el usuario salta páginas, ordena por columnas y espera
  ver el total.
- Los catálogos/consultas internas rara vez llegan a offsets donde el
  costo importa; con índices en las columnas ordenables/filtrables rinde
  bien.
- Contrato simple y predecible para cualquier backend (Spring Boot con
  `Pageable` lo da casi gratis).

Contrato propuesto:

```
GET /api/catalogos?clave=&descripcion=&status=ACTIVO
    &page=0&size=20&sort=clave,asc
→ { content: [...], totalElements: 123, totalPages: 7, page: 0, size: 20 }
```

(forma tipo Spring Data `Page`; si el backend es otro, se adapta el DTO
en el servicio, la pantalla no cambia.)

Si algún módulo futuro es un feed enorme o de scroll infinito, ese módulo
puede usar cursor sin cambiar el resto de la plantilla.

## 7. Arquitectura de carpetas propuesta

```
src/app/
  core/            # singletones: auth, interceptores, layout service,
                   #   configuración, manejo de errores
  shared/          # componentes/directivas/pipes reutilizables de UI
    crud/          #   piezas genéricas de CRUD (tabla, filtros, diálogo)
  layout/          # AdminLayout: topbar + sidebar + outlet
  features/
    catalogos/     # primer CRUD clave+descripción+status
    ...            # módulos futuros, uno por carpeta, lazy
  app.routes.ts
  app.config.ts
```

Principio: **genérico por composición, no por mega-componente**.
La tentación es un `<app-crud>` configurable que lo haga todo; eso se
vuelve inmantenible. Mejor: piezas reutilizables (servicio base de datos
paginados, estado de consulta con signals, tabla con columnas definidas,
diálogo de formulario) que cada CRUD compone. El primer CRUD se escribe
concreto y bien; al segundo CRUD se extrae lo común con evidencia real.

Estado de una pantalla CRUD (patrón):
- `query = signal({ filtros, page, size, sort })` — única fuente de verdad.
- Datos derivados de `query` vía `httpResource` o servicio + `switchMap`
  (cancela peticiones anteriores al cambiar filtros/página).
- Acciones (crear/editar/desactivar) llaman al servicio y refrescan la
  consulta actual; Toast de resultado.

## 8. Tipos de CRUD previstos (roadmap de la plantilla)

1. **Clave + descripción + status** (este primero): catálogos simples.
2. CRUD con más campos y tipos (fechas, montos, selects dependientes).
3. Maestro-detalle (cabecera + renglones).
4. Consulta/reporte: solo lectura, filtros avanzados, exportación
   (CSV/Excel/PDF según backend).
5. CRUD con árbol (categorías jerárquicas) si se necesita.

## 9. Decisiones pendientes antes de crear el proyecto

1. Versión final: Angular 21 + PrimeNG compatible libre, o Angular 20 si
   PrimeNG aún no soporta 21 al crear el proyecto. (Verificar en npm.)
2. ¿Backend real desde el inicio (Spring Boot, por su stack) o mock en
   frontend con la misma forma de API para avanzar la plantilla?
3. Nombre del proyecto y del primer catálogo de ejemplo.
4. Tema PrimeNG (Aura es el moderno por defecto) y color primario/logo.
5. Autenticación: ¿login real contra API/JWT desde el inicio o usuario
   demo en el shell mientras se construye la plantilla?

## 10. Siguiente paso sugerido

Confirmar las decisiones del punto 9 y crear el esqueleto: proyecto
Angular + PrimeNG, shell admin (topbar/sidebar colapsable), y el primer
CRUD clave+descripción+status completo (filtros, orden, paginación
server-side simulada o real, alta/edición, baja lógica), compilando y
listo para correr.
