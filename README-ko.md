# dsh-hidden-risk-map

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 법규 시효 경보(2026-05-01)**: 위험화학물질 중대 위험요인 판정 교차 참조는 2026-05-01 시행된 『중화인민공화국 위험화학물질안전법』(주석령 제64호)에 맞춰야 합니다.

## 개요

`dsh-hidden-risk-map`은 EHS 관리자와 안전 점검 담당자를 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 플러그인입니다. JSON/YAML 안전 위험요인 대장을 읽어 `rules/hidden-risk-map.yaml`(`HR-001`–`HR-004`)의 리터럴 키워드로 『공무기업 중대사고 위험요인 판정기준』(응급관리부령 제10호) 후보 조항에 매핑하고, 미매핑 행, 타 규정 관할 행, 시정조치 누락 행 및 고빈도 적중 조항을 명확히 표시합니다.

![dsh-hidden-risk-map 도구 카드](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. 대화창에서 기본 샘플(`samples/quickstart/input/HR-001-unsafe.json`) 실행:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. 또는 빌드 후 오프라인 검증 실행:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

예상 요약 출력: `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`.

## 핵심 기능

- **미매핑 행 명시적 노출(`HR-001`)**: 키워드와 일치하지 않은 행을 모두 나열하여 "0건 일치 = 위험 없음"으로 오독되는 것을 방지합니다.
- **제10호령 및 제2조 경계 준수(`HR-002`)**: 현행 제10호령만 인용하며 위험화학물질·소방·가스·특수설비는 타 규정 확인 대상으로 안내합니다.
- **시정조치 마감 및 집중 적중 알림(`HR-003`/`HR-004`)**: `requiredFields`로 마감 필드를, `maxHitsPerClause`로 단일 조항 집중 적중을 점검합니다.
- **엄격한 열 감지 및 읽기 전용**: 인식된 위험 설명 열이 없으면 추측하지 않고 거부하며 완전 오프라인 메모리 내에서 실행됩니다.

## 작동 방식

대장의 `entries[]`에서 위험 설명 텍스트를 읽어 제3조 공통 조항 및 제4–14조 업종 조항에 키워드 매핑하고, `HR-001`–`HR-004`를 통해 `issues[]`, `skipped[]`, `warnings`를 출력합니다.

![dsh-hidden-risk-map 매핑 흐름도](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## 명령, 도구 및 UI

- **도구**: `hidden_risk_map`(JSON/YAML 파일 경로 또는 인라인 텍스트 지원; 상세 내용은 [docs/configuration.md](docs/configuration.md)).
- **UI**: DSH 호스트 도구 카드에 직접 표시됩니다.

## 설정

플러그인 설정으로 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`를 지원합니다. 규칙별 `keywords`, `industry`, `requiredFields`, `maxHitsPerClause`는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 순수 로컬 읽기 전용 ESM(`network: false`, `writes: []`).
- **법적 판정이 아닌 키워드 검색**: 모호한 의미 추론을 하지 않으며 검토용 후보 조항 단서만 제공합니다.
- **타 규정 이관 경계**: 제10호령 제2조에 따라 위험화학물질·소방·가스·특수설비는 해당 규정을 확인하도록 안내합니다.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환), Node.js `^24.22.3 || >=26.13.1`.
- **변경 이력**: [CHANGELOG.md](CHANGELOG.md) 참고.

## 확장 및 고급 사용법

- **기업 용어 및 업종 설정**: `rules/hidden-risk-map.yaml`을 복사해 `clauses[].keywords`, `industry`, `requiredFields`를 추가하고 `rulesFile`로 지정하세요.
- **안전 점검 연계**: `dsh-emergency-plan` 및 `dsh-hazchem-check`와 함께 활용할 수 있습니다.

## FAQ

**일치한 조항이 0건이면 중대 사고 위험요인이 없다는 뜻인가요?**
아니요. `HR-001`이 미매핑 행을 모두 명시하므로 다른 업종, 타 규정 또는 표현 차이 여부를 검토해야 합니다.

**내보낸 표에 `隐患描述` 열이 없으면 가장 긴 열을 자동 선택하나요?**
아니요. 사전 정의된 후보 열 이름이 모두 없으면 추측하지 않고 거부하며 실제 열 목록을 반환합니다.

**소방이나 특수설비 행이 공무 조항에 매핑되지 않는 이유는 무엇인가요?**
제10호령 제2조가 해당 분야를 타 규정 관할로 지정하고 있어 `HR-002`가 해당 규정 확인을 안내합니다.

## 생태계 및 상호운용성

PerryLink의 DeepSeek Harness 플러그인 제품군에 속하며 `dsh-hazchem-check`, `dsh-hazplan-check`, `dsh-emergency-plan`과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 타입 검사, 테스트, `check:citations`, README 동기화, 자체 완결성, 락파일 검사를 실행합니다. 라이선스는 [Apache-2.0](LICENSE)입니다.
