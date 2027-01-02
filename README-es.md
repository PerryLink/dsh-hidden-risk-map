# dsh-hidden-risk-map

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Aviso regulatorio P0 (2026-05-01)**: Las referencias cruzadas sobre determinación de peligros mayores con sustancias químicas peligrosas deben alinearse con la *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial n.º 64), vigente desde el 2026-05-01.

## Descripción general

`dsh-hidden-risk-map` es un complemento sin conexión y de solo lectura de DeepSeek Harness (DSH) para responsables de EHS e inspectores de riesgos. Lee registros JSON/YAML de riesgos de seguridad y asigna cada fila mediante palabras clave literales en `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) a cláusulas candidatas de la Orden MEM n.º 10, exponiendo explícitamente filas sin asignar, elementos regidos por otras normativas, campos de cierre faltantes y cláusulas de alta coincidencia.

![Tarjeta de herramienta dsh-hidden-risk-map](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## Inicio rápido

1. Instalar el complemento:

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. Probar en el chat con el ejemplo incluido (`samples/quickstart/input/HR-001-unsafe.json`):

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. O compilar y ejecutar el script sin conexión:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Resumen esperado: `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`.

## Capacidades principales

- **Reporte explícito de filas sin asignar (`HR-001`)**: Muestra toda fila sin coincidencia de palabras clave para evitar interpretar «0 cláusulas» como «0 riesgos».
- **Orden MEM n.º 10 y límites del artículo 2 (`HR-002`)**: Cita solo la edición vigente y deriva químicos peligrosos, incendios, gas y equipos especiales a sus normativas específicas.
- **Cierre correctivo y agrupación configurables (`HR-003`/`HR-004`)**: Soporta `requiredFields` y `maxHitsPerClause`.
- **Detección estricta de columnas y solo lectura**: Rechaza tablas sin columna de descripción reconocida en lugar de adivinar; se ejecuta en memoria sin red ni escritura.

## Cómo funciona

Lee el texto de riesgo en `entries[]`, busca palabras clave literales frente al artículo 3 general y los artículos sectoriales 4–14, y genera `issues[]`, `skipped[]` y `warnings` mediante `HR-001`–`HR-004`.

![Flujo de mapeo de dsh-hidden-risk-map](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hidden_risk_map` (rutas JSON/YAML o contenido en línea; detalles en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se muestra directamente mediante la tarjeta de herramienta de DSH.

## Configuración

Las claves de complemento incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`. Las opciones por regla (`keywords`, `industry`, `requiredFields`, `maxHitsPerClause`) están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: ESM local de solo lectura (`network: false`, `writes: []`) sin red, modelos externos ni escritura en disco.
- **Búsqueda por palabras clave, no dictamen legal**: No hace inferencia semántica difusa; solo ofrece pistas para revisión humana.
- **Exclusión entre regímenes**: Conforme al artículo 2 de la Orden MEM n.º 10, químicos peligrosos, incendios, gas y equipos especiales se remiten a sus reglamentos respectivos.

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Vocabulario empresarial y filtro sectorial**: Copia `rules/hidden-risk-map.yaml` para añadir términos a `clauses[].keywords`, definir `industry` y `requiredFields`, y apúntalo con `rulesFile`.
- **Flujos combinados**: Combínalo con `dsh-emergency-plan` y `dsh-hazchem-check`.

## Preguntas frecuentes

**Si no coincide ninguna cláusula, ¿significa que no hay riesgos mayores?**
No. `HR-001` lista todas las filas sin asignar para revisión manual.

**¿Qué pasa si falta la columna `隐患描述`?**
El lector rechaza la entrada y lista las columnas encontradas en lugar de adivinar.

**¿Por qué no se asignan elementos de incendio o equipos especiales a cláusulas industriales?**
El artículo 2 de la Orden MEM n.º 10 los remite a otras normativas, lo cual señala `HR-002`.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DSH de PerryLink junto con `dsh-hazchem-check`, `dsh-hazplan-check` y `dsh-emergency-plan`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta comprobación de tipos, pruebas, `check:citations`, sincronización de README, verificación autocontenida y lockfile. Licenciado bajo [Apache-2.0](LICENSE).
