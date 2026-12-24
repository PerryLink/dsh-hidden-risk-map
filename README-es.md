# dsh-hidden-risk-map

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

> **Aviso normativo P0 (2026-05-01)**: Las referencias cruzadas a determinaciones de peligros mayores por sustancias químicas peligrosas deben alinearse con la *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial n.º 64), vigente desde el 2026-05-01.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,319** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hidden-risk-map); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-hidden-risk-map` es un complemento de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a responsables de EHS y revisores de inspección de peligros. Lee un registro de peligros de seguridad en JSON o YAML (una fila por peligro registrado) y mapea cada fila mediante palabras clave literales en `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) a cláusulas candidatas de los *Criterios para Determinar Peligros de Accidentes Mayores en Empresas Industriales y Comerciales* (Orden MEM n.º 10), enumerando explícitamente filas sin mapear, elementos de otro régimen, campos de acción correctiva faltantes y cláusulas con alta incidencia.

![dsh-hidden-risk-map tool card screenshot](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. Habilítalo en tu parche de perfil (funciona directamente con `rules/hidden-risk-map.yaml`):

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hidden-risk-map'
node samples/quickstart/run.mjs --json
```

Resumen de salida esperado: `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}` (según `samples/quickstart/expected/result.json`). Para desinstalar, usa `dsh plugin --profile <name> remove dsh-hidden-risk-map`.

## Capacidades principales

- **Informe explícito de filas sin mapear**: `HR-001` muestra cada fila del registro que no coincide con ninguna palabra clave en lugar de descartarla en silencio, evitando que "0 cláusulas coincidentes" se malinterprete como "0 peligros".
- **Límites de la Orden MEM n.º 10 y Artículo 2**: Cita únicamente la Orden MEM n.º 10 vigente (nunca la edición derogada de 2017), mientras `HR-002` marca entradas de sustancias químicas peligrosas, incendios, gas y equipos especiales como regidas por otras normativas.
- **Comprobaciones configurables de cierre y agrupación**: Activa `HR-003` (`requiredFields`) para verificar columnas de cierre de acciones correctivas y `HR-004` (`maxHitsPerClause`) para marcar cláusulas con un número inusual de filas.
- **Detección estricta de columnas y seguridad de solo lectura**: Rechaza registros sin columnas reconocidas de descripción de peligro en lugar de adivinar el campo más largo; se ejecuta estrictamente en memoria sin red ni escritura de archivos.

## Cómo funciona

El complemento lee el texto de peligro de `entries[]`, compara palabras clave literales con el Artículo 3 general y los Artículos sectoriales 4–14, y enruta los hallazgos mediante `HR-001`–`HR-004` hacia `issues[]`, `skipped[]` y `warnings` no fatales de análisis.

![dsh-hidden-risk-map mapping matrix and flow](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hidden_risk_map` (acepta rutas de archivos JSON/YAML o material en línea; lista completa de parámetros, tabla de reglas y precedencia de columnas en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se renderiza directamente mediante la tarjeta de herramienta del host DSH sin registrar ranuras de cliente ni comandos de barra adicionales.

## Configuración

Las claves a nivel de complemento incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; las opciones de regla admiten ampliar `keywords` de `HR-001` y configurar `industry` de `HR-002`, `requiredFields` de `HR-003` y `maxHitsPerClause` de `HR-004`. Consulta [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
      config:
        disabledRules: [HR-004]
        timeoutMs: 180000
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Complemento ESM puramente local y de solo lectura (`network: false`, `writes: []`) sin solicitudes de red salientes, llamadas a modelos ni modificación de archivos.
- **Recuperación por palabras clave, no determinación legal**: La lista de palabras clave es una ayuda de búsqueda curada por humanos, no texto legal, y no realiza inferencia semántica difusa. Los resultados son solo pistas de revisión, nunca determinaciones de peligro de accidente mayor ni aprobaciones de cierre.
- **Exclusión entre regímenes**: Según el Artículo 2 de la Orden MEM n.º 10, los productos químicos peligrosos, incendios, gas combustible y equipos especiales se marcan para consultar sus respectivas normativas.

## Compatibilidad

- **Host y entorno de ejecución**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` y `pnpm@11.7.0`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Vocabularios empresariales y filtros sectoriales**: Copia `rules/hidden-risk-map.yaml` para añadir terminología propia en `clauses[].keywords` de `HR-001`, establecer `industry` de `HR-002` y configurar `requiredFields` de `HR-003`, luego apunta `rulesFile` al YAML personalizado.
- **Flujos combinados de seguridad**: Combínalo con `dsh-emergency-plan` y `dsh-hazchem-check` para cubrir integridad del plan de emergencia y coherencia de inventario químico junto con el mapeo de peligros.

## Preguntas frecuentes

**Si cero cláusulas coinciden con mi registro, ¿significa que no hay peligros de accidente mayor?**
No. `HR-001` enumera explícitamente cada fila sin coincidencia como no mapeada para que los revisores comprueben si pertenece a otro sector, otro régimen normativo o utiliza otra redacción.

**¿Qué ocurre si mi tabla exportada carece de una columna `隐患描述`?**
El lector rechaza la entrada y enumera las columnas encontradas en lugar de adivinar el campo de texto más largo, evitando que IDs o fechas se traten en silencio como descripciones de peligro.

**¿Por qué los elementos de incendio o equipos especiales no se mapean a cláusulas industriales y comerciales?**
El Artículo 2 de la Orden MEM n.º 10 delega productos químicos peligrosos, incendios, gas y equipos especiales a otras normativas, por lo que `HR-002` indica explícitamente consultar dichos regímenes.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de [PerryLink](https://github.com/PerryLink) y complementa a `dsh-hazchem-check`, `dsh-hazplan-check` y `dsh-emergency-plan`. Consulta los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas Vitest, controles de citas (`check:citations`), sincronización de README, verificación autocontenida y control del archivo lock. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
