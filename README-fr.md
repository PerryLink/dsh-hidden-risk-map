# dsh-hidden-risk-map

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Avis réglementaire P0 (2026-05-01)** : Les renvois relatifs à la détermination des dangers majeurs liés aux produits chimiques dangereux doivent s'aligner sur la *Loi sur la sécurité des produits chimiques dangereux de la RPC* (Décret présidentiel n° 64), en vigueur depuis le 2026-05-01.

## Présentation

`dsh-hidden-risk-map` est un plugin DeepSeek Harness (DSH) hors ligne et en lecture seule pour les responsables HSE et auditeurs de risques. Il lit les registres JSON/YAML de risques et associe chaque ligne par mots-clés littéraux dans `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) aux clauses candidates de l'arrêté MEM n° 10, en listant explicitement les lignes non mappées, les éléments relevant d'autres réglementations, les champs de clôture manquants et les clauses fortement sollicitées.

![Carte d'outil dsh-hidden-risk-map](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. Tester dans le chat avec l'échantillon inclus (`samples/quickstart/input/HR-001-unsafe.json`) :

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. Ou compiler et exécuter le script hors ligne :

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Résumé attendu : `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`.

## Fonctionnalités clés

- **Signalement explicite des lignes non mappées (`HR-001`)** : Expose chaque ligne sans correspondance pour éviter de confondre « 0 clause » avec « 0 danger ».
- **Arrêté MEM n° 10 et limites de l'article 2 (`HR-002`)** : Cite uniquement la version en vigueur et redirige produits chimiques dangereux, incendie, gaz et équipements spéciaux vers leurs réglementations dédiées.
- **Contrôles configurables de clôture et de concentration (`HR-003`/`HR-004`)** : Prend en charge `requiredFields` et `maxHitsPerClause`.
- **Détection stricte des colonnes et lecture seule** : Rejette les tableaux sans colonne de description reconnue au lieu de deviner ; s'exécute en mémoire sans réseau ni écriture.

## Fonctionnement

Lit les descriptions dans `entries[]`, recherche les mots-clés littéraux pour l'article 3 général et les articles sectoriels 4–14, puis émet `issues[]`, `skipped[]` et `warnings` via `HR-001`–`HR-004`.

![Flux de mappage dsh-hidden-risk-map](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## Commandes, outils et interface

- **Outil** : `hidden_risk_map` (chemins JSON/YAML ou texte en ligne ; détails dans [docs/configuration.md](docs/configuration.md)).
- **Interface** : Affichage direct via la carte d'outil de l'hôte DSH.

## Configuration

Les clés de plugin incluent `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs`. Les options par règle (`keywords`, `industry`, `requiredFields`, `maxHitsPerClause`) sont décrites dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : ESM local en lecture seule (`network: false`, `writes: []`) sans réseau, modèle externe ni écriture disque.
- **Recherche par mots-clés, pas qualification légale** : Sans inférence sémantique floue ; produit uniquement des pistes pour revue humaine.
- **Exclusion inter-régimes** : Selon l'article 2 de l'arrêté MEM n° 10, produits chimiques dangereux, incendie, gaz et équipements spéciaux renvoient aux textes dédiés.

## Compatibilité

- **Hôte et runtime** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Historique** : Voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et utilisation avancée

- **Vocabulaire métier et filtre sectoriel** : Copiez `rules/hidden-risk-map.yaml` pour enrichir `clauses[].keywords`, définir `industry` et `requiredFields`, puis pointez `rulesFile`.
- **Workflows combinés** : Associez-le à `dsh-emergency-plan` et `dsh-hazchem-check`.

## FAQ

**Si aucune clause ne correspond, cela signifie-t-il qu'il n'y a aucun danger majeur ?**
Non. `HR-001` liste toutes les lignes non mappées pour vérification manuelle.

**Que se passe-t-il si la colonne `隐患描述` est absente ?**
Le lecteur rejette l'entrée et indique les colonnes trouvées sans deviner.

**Pourquoi les lignes incendie ou équipements spéciaux ne sont-elles pas mappées ici ?**
L'article 2 de l'arrêté MEM n° 10 les renvoie à d'autres réglementations, signalées par `HR-002`.

## Écosystème et interopérabilité

Fait partie de la famille de plugins DSH PerryLink aux côtés de `dsh-hazchem-check`, `dsh-hazplan-check` et `dsh-emergency-plan`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute la vérification de types, les tests, `check:citations`, la synchro README, l'autonomie et le lockfile. Licence [Apache-2.0](LICENSE).
