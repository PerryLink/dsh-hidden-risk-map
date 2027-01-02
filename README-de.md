# dsh-hidden-risk-map

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0-Regulierungshinweis (2026-05-01)**: Querverweise auf die Einstufung schwerer Gefahrstoff-Gefährdungen müssen dem ab 2026-05-01 geltenden *Gesetz der VR China über die Sicherheit gefährlicher Chemikalien* (Präsidialerlass Nr. 64) entsprechen.

## Überblick

`dsh-hidden-risk-map` ist ein schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für EHS-Manager und Gefährdungsprüfer. Es liest JSON/YAML-Gefährdungsregister und ordnet jede Zeile anhand exakter Schlüsselwörter aus `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) Kandidatenklauseln der MEM-Verordnung Nr. 10 zu, während nicht zugeordnete Zeilen, fachfremde Regelungsbereiche, fehlende Abschlussfelder und Häufungen explizit ausgewiesen werden.

![dsh-hidden-risk-map Werkzeugkarte](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. Im Chat mit dem mitgelieferten Beispiel (`samples/quickstart/input/HR-001-unsafe.json`) testen:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. Oder nach dem Build offline ausführen:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Erwartete Zusammenfassung: `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`.

## Kernfunktionen

- **Explizite Meldung nicht zugeordneter Zeilen (`HR-001`)**: Zeigt jede Zeile ohne Schlüsselwort-Treffer an, damit „0 Treffer“ nicht als „0 Gefährdungen“ missverstanden wird.
- **MEM-Verordnung Nr. 10 & Artikel-2-Grenzen (`HR-002`)**: Zitiert nur die gültige Fassung und verweist Gefahrstoffe, Brandschutz, Gas und Sonderanlagen an ihre jeweiligen Vorschriften.
- **Konfigurierbare Abschluss- & Häufungsprüfungen (`HR-003`/`HR-004`)**: Unterstützt `requiredFields` und `maxHitsPerClause`.
- **Strikte Spaltenerkennung & Schreibschutz**: Lehnt Tabellen ohne erkannte Beschreibungsspalte ab, statt zu raten; läuft rein im Arbeitsspeicher ohne Netzwerk oder Schreibzugriff.

## Funktionsweise

Liest Gefährdungstexte aus `entries[]`, gleicht Schlüsselwörter gegen Artikel 3 (allgemein) sowie Artikel 4–14 (Branchen) ab und gibt über `HR-001`–`HR-004` strukturierte `issues[]`, `skipped[]` und `warnings` aus.

![dsh-hidden-risk-map Zuordnungsablauf](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## Befehle, Werkzeuge & UI

- **Werkzeug**: `hidden_risk_map` (JSON/YAML-Dateipfad oder Inline-Inhalt; Details in [docs/configuration.md](docs/configuration.md)).
- **UI**: Direkte Darstellung über die DSH-Host-Werkzeugkarte.

## Konfiguration

Plugin-Schlüssel umfassen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs`. Regel-Optionen (`keywords`, `industry`, `requiredFields`, `maxHitsPerClause`) stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Rein lokales schreibgeschütztes ESM (`network: false`, `writes: []`) ohne Netzwerk, externe Modelle oder Schreibzugriffe.
- **Schlüsselwortsuche statt Rechtsurteil**: Keine unscharfe Semantik-Inferenz; liefert ausschließlich Prüfhinweise für menschliche Prüfer.
- **Abgrenzung zu anderen Regelwerken**: Gemäß Artikel 2 der MEM-Verordnung Nr. 10 werden Gefahrstoffe, Brandschutz, Brenngas und Sonderanlagen an ihre eigenen Vorschriften verwiesen.

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem PTC-Standardmodus in `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Verlauf**: Siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterungen & fortgeschrittene Nutzung

- **Betriebsvokabular & Branchenfilter**: `rules/hidden-risk-map.yaml` kopieren, `clauses[].keywords`, `industry` und `requiredFields` ergänzen und per `rulesFile` laden.
- **Kombinierte Sicherheits-Workflows**: Mit `dsh-emergency-plan` und `dsh-hazchem-check` kombinierbar.

## FAQ

**Bedeutet kein einziger Klausel-Treffer, dass keine schwere Unfallgefährdung vorliegt?**
Nein. `HR-001` listet alle nicht zugeordneten Zeilen explizit zur manuellen Prüfung auf.

**Was passiert, wenn die Spalte `隐患描述` fehlt?**
Der Reader lehnt die Eingabe ab und listet die vorgefundenen Spalten auf, ohne zu raten.

**Warum werden Brandschutz- oder Sonderanlagen-Einträge nicht auf Industrie-Klauseln abgebildet?**
Artikel 2 der MEM-Verordnung Nr. 10 weist diese Bereiche anderen Vorschriften zu, worauf `HR-002` hinweist.

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Plugin-Familie zusammen mit `dsh-hazchem-check`, `dsh-hazplan-check` und `dsh-emergency-plan`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt Typprüfung, Tests, `check:citations`, README-Abgleich, Eigenständigkeits- und Lockfile-Prüfung aus. Lizenziert unter [Apache-2.0](LICENSE).
