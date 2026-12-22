import { CampoCrud, CrudDefinition } from './crud-definition.model';

const IDENTIFICADOR = /^[a-z][a-zA-Z0-9]*$/;
const KEBAB = /^[a-z][a-z0-9-]*$/;

/**
 * Nombres, rutas y entidades que ya existen en el sistema. El panel crea
 * CRUDs nuevos, así que una definición no puede reutilizarlos: al generar
 * un CRUD nuevo hay que agregar aquí su nombre, ruta y entidad.
 */
const NOMBRES_EXISTENTES = new Set([
  'inicio',
  'catalogos',
  'tipos-transporte',
  'marcas-autos',
  'usuarios',
  'crear-crud',
]);
const RUTAS_EXISTENTES = new Set([
  'inicio',
  'catalogos',
  'tipos-transporte',
  'marcas-autos',
  'usuarios',
  'crear-crud',
]);
const ENTIDADES_EXISTENTES = new Set([
  'catalogo',
  'tipo-transporte',
  'marca-auto',
  'usuario',
]);

/** Validación de la definición según las reglas del esquema de metadatos. */
export function validarDefinicion(def: CrudDefinition): string[] {
  const errores: string[] = [];
  if (!KEBAB.test(def.crud.name)) errores.push('El nombre del CRUD debe ser kebab-case (ej. ordenes-compra).');
  if (!KEBAB.test(def.crud.entity)) errores.push('La entidad debe ser kebab-case en singular (ej. orden-compra).');
  if (!def.crud.title.trim()) errores.push('El título del CRUD es requerido.');
  if (!KEBAB.test(def.crud.route)) errores.push('La ruta debe ser kebab-case sin diagonal inicial.');
  if (NOMBRES_EXISTENTES.has(def.crud.name)) {
    errores.push(`El nombre '${def.crud.name}' ya existe en el sistema; usa un nombre nuevo para este CRUD.`);
  }
  if (RUTAS_EXISTENTES.has(def.crud.route)) {
    errores.push(`La ruta '${def.crud.route}' ya existe en el sistema; usa una ruta nueva para este CRUD.`);
  }
  if (ENTIDADES_EXISTENTES.has(def.crud.entity)) {
    errores.push(`La entidad '${def.crud.entity}' ya existe en el sistema; usa una entidad nueva para este CRUD.`);
  }
  if (!def.fields.length) errores.push('Define al menos un campo.');

  const vistas = new Set<string>();
  def.fields.forEach((campo, i) => {
    const donde = campo.property || `campo ${i + 1}`;
    if (!IDENTIFICADOR.test(campo.property)) {
      errores.push(`${donde}: la propiedad debe ser camelCase válido.`);
    }
    if (vistas.has(campo.property)) errores.push(`${donde}: propiedad duplicada.`);
    vistas.add(campo.property);
    if (!campo.label.trim()) errores.push(`${donde}: la etiqueta es requerida.`);
    if (campo.inputType === 'select' && !campo.lov?.trim()) {
      errores.push(`${donde}: un select exige LOV (método del servicio, ej. getStatus).`);
    }
    if (campo.inputType === 'popup' && !campo.popup?.searchMethod?.trim()) {
      errores.push(`${donde}: un popup exige método de búsqueda.`);
    }
    if (campo.maxLength !== null && campo.maxLength <= 0) {
      errores.push(`${donde}: el máximo de caracteres debe ser positivo.`);
    }
    if (campo.min !== null && campo.max !== null && campo.min > campo.max) {
      errores.push(`${donde}: min no puede ser mayor que max.`);
    }
    if (campo.type === 'boolean' && !['checkbox', 'switch', 'select'].includes(campo.inputType)) {
      errores.push(`${donde}: un boolean usa checkbox, switch o select.`);
    }
    if (campo.type === 'date' && campo.inputType !== 'date' && campo.inputType !== 'text') {
      errores.push(`${donde}: una fecha usa input date.`);
    }
    if (campo.required && campo.inForm && !campo.visible) {
      errores.push(`${donde}: un campo requerido no puede ser invisible en el formulario.`);
    }
  });

  if (def.fields.length && !def.fields.some((c) => c.inFilter)) errores.push('Al menos un campo debe ir en filtros.');
  if (def.fields.length && !def.fields.some((c) => c.inGrid)) errores.push('Al menos un campo debe ir en la tabla.');
  if (def.fields.length && !def.fields.some((c) => c.inForm)) errores.push('Al menos un campo debe ir en el formulario.');
  return errores;
}

const yn = (v: boolean) => (v ? 'Y' : 'N');
const celda = (v: unknown) => (v === null || v === undefined || v === '' ? '' : String(v));
const directivaVisible = (d: string | null) =>
  d === 'onlyNumbers' ? 'Only Numbers' : d === 'upperCase' ? 'UpperCase' : celda(d);

/** Documento de especificación con el mismo formato del ejemplo Catálogos. */
export function generarEspecificacion(def: CrudDefinition): string {
  const { crud } = def;
  const filtros = def.fields.filter((c) => c.inFilter);
  const lineas: string[] = [
    `# Especificación de CRUD — ${crud.title || crud.name}`,
    '',
    'Documento que Alfred entrega a mf para pedir la creación de un CRUD nuevo,',
    'exportado desde el panel CREAR CRUD de admin-crud-template.',
    '',
    '- **Skill a usar:** `generar-crud-angular-primeng`',
    '  (`~/workspace/custom-skills/generar-crud-angular-primeng/SKILL.md`)',
    '- **Definición máquina:** `crud-definition.json` (se exporta junto a este documento)',
    '- **Proyecto destino:** `admin-crud-template`, Angular 21 + PrimeNG',
    '- **Entrega:** archivos nuevos en rama + Pull Request, sin merge directo',
    '',
    '## CRUD',
    '',
    `- Nombre: \`${crud.name}\` · Entidad: \`${crud.entity}\` · Título: ${crud.title}`,
    `- Ruta: \`${crud.route}\` · Icono de menú: \`${crud.menuIcon}\``,
    `- Identidad: \`${crud.idProperty}\`, generada por el servidor, no editable`,
    `- Baja: ${crud.deleteMode === 'logical' ? 'lógica por status, nunca borrado físico' : 'física (confirmada)'}`,
    '',
    '## Filtros',
    '',
    '| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...filtros.map(
      (c) =>
        `| ${c.property} | ${c.type} | ${c.label} | ${c.inputType === 'select' ? 'select/dropdown' : c.inputType} | ${yn(c.required)} | ${celda(c.defaultFilter ?? c.default)} | ${yn(c.disabled)} | ${directivaVisible(c.directive)} | ${celda(c.min)} | ${celda(c.max)} | ${celda(c.maxLength)} | ${celda(c.pipe)} |`,
    ),
    '',
    '## CRUD',
    '',
    '| Propiedad | Type | Name | Input type | Required | Default | Disabled | Directive | Min | Max | Máx. caracteres | Pipe | Editable | LOV | PopUp |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...def.fields.map(
      (c) =>
        `| ${c.property} | ${c.type} | ${c.label} | ${c.inputType === 'select' ? 'select/dropdown' : c.inputType} | ${yn(c.required)} | ${celda(c.default)} | ${yn(c.disabled)} | ${directivaVisible(c.directive)} | ${celda(c.min)} | ${celda(c.max)} | ${celda(c.maxLength)} | ${celda(c.pipe)} | ${yn(c.editable)} | ${c.lov ? `${c.lov}()` : ''} | ${c.popup ? c.popup.searchMethod : ''} |`,
    ),
    '',
    'Secciones por campo (filtro/tabla/formulario), ordenable y visible van en',
    'el JSON máquina (`inFilter`, `inGrid`, `inForm`, `sortable`, `visible`).',
    '',
    '## Endpoints',
    '',
    'Todos POST, servicio mock con forma de API. Contratos completos en la',
    'skill, `references/contratos-endpoints.md`.',
    '',
    '| Name | Type | URL | Payload | Response |',
    '|---|---|---|---|---|',
    ...def.endpoints.map(
      (e) =>
        `| ${e.name} | ${e.method} | \`${e.url}\` | \`${JSON.stringify(e.payload)}\` | \`${JSON.stringify(e.response)}\` |`,
    ),
    '',
    '## Export',
    '',
    `Export Excel: **${yn(def.export.excel)}** · Export PDF: **${yn(def.export.pdf)}**. En cliente, sobre los registros`,
    'filtrados, no solo la página visible.',
    '',
    '## Archivos que se crearían',
    '',
    `- \`src/app/features/${crud.name}/${crud.entity}.model.ts\` — interfaces del registro,`,
    '  filtros, consulta y guardar.',
    `- \`src/app/features/${crud.name}/${crud.entity}-mock.service.ts\` — servicio mock con`,
    '  los cinco endpoints POST y las LOV como métodos del servicio.',
    `- \`src/app/features/${crud.name}/${crud.name}-page.ts\` con \`.html\` y \`.scss\` —`,
    '  filtros, tabla lazy PrimeNG, orden, paginación, acciones y export.',
    `- \`src/app/features/${crud.name}/${crud.entity}-form-dialog.ts\` — alta y edición con`,
    '  validaciones derivadas de los metadatos.',
    `- \`src/app/features/${crud.name}/${crud.entity}-mock.service.spec.ts\` — tests del`,
    '  servicio.',
    '- Directivas compartidas si faltan en `src/app/shared/` (Only Numbers,',
    '  UpperCase), una sola vez y reutilizables.',
    `- Ruta lazy \`${crud.route}\` en \`src/app/app.routes.ts\` y entrada ${crud.title} en`,
    '  el menú del layout.',
    '',
    '## Checklist de aceptación',
    '',
    '- [ ] La pantalla abre desde el menú y la ruta es lazy.',
    '- [ ] Los filtros definidos filtran en el mock, con búsqueda de texto sin',
    '      mayúsculas ni acentos.',
    '- [ ] La tabla ordena por las columnas ordenables y pagina 10/20/50 sin',
    '      perder filtros.',
    '- [ ] Alta y edición validan requeridos y máximos, y un valor de solo',
    '      espacios no pasa como válido.',
    '- [ ] La baja respeta el modo definido y los errores del servicio se',
    '      muestran con su razón, conservando lo capturado.',
    '- [ ] Export Excel/PDF según flags, sobre los registros filtrados.',
    '- [ ] Tests y build pasan, y la entrega va en rama + Pull Request.',
    '',
  ];
  return lineas.join('\n');
}

/** Valor de ejemplo para la vista previa según el campo. */
export function valorEjemplo(campo: CampoCrud, fila: number): string {
  if (campo.default !== null && campo.default !== undefined && fila === 0) {
    return String(campo.default);
  }
  switch (campo.type) {
    case 'number':
      return String(1001 + fila);
    case 'boolean':
      return fila % 2 ? 'No' : 'Sí';
    case 'date':
      return `2026-0${fila + 1}-15`;
    default:
      return campo.directive === 'upperCase'
        ? `${campo.label.toUpperCase()} ${fila + 1}`
        : `${campo.label} ${fila + 1}`;
  }
}

export function filasEjemplo(def: CrudDefinition, cantidad = 3): Record<string, string>[] {
  return Array.from({ length: cantidad }, (_, fila) =>
    Object.fromEntries(def.fields.map((c) => [c.property, valorEjemplo(c, fila)])),
  );
}
