# Token Year · 한국어

<details>
<summary>🌐 언어 (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · **한국어** · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[웹사이트](https://year.modelcost-ai.com/?lang=ko) · [소스 코드](https://github.com/Han-1413141/token-year) · [전체 가이드 · en](../../README.md) · [라이선스 · MIT](../../LICENSE)

Token Year는 내 기기에 저장된 AI 세션 기록으로 2026년 활동을 직접 살펴볼 수 있는 연간 보고서를 만듭니다.

가장 바빴던 날을 찾고 시간대별 사용량과 자주 쓴 모델을 살펴보세요.

## 빠른 시작

세션이 저장된 컴퓨터에 Git, Node.js 24, npm을 설치하세요. 선택 기능인 첫 요청 분석에는 Python 3.11 이상이 필요합니다.

의존성을 설치할 때는 인터넷 연결이 필요합니다. 설치 후에는 로그인 없이 오프라인에서 보고서를 만들 수 있습니다.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Chrome이나 Edge에서 `my-year/token-year-2026.html`을 열고 히트맵에서 날짜를 선택해 시간대별 기록을 살펴보세요.

다시 실행할 때는 새 출력 디렉터리를 선택하세요. 이 예제에서는 메시지 분석을 건너뛰고 토큰 집계에 필요한 세션 이벤트를 읽습니다.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## 집계 항목

합계에는 백그라운드 작업을 포함해 기록된 입력, 출력, 캐시 사용량이 모두 반영됩니다. 삭제된 파일이나 클라우드에만 있는 세션 때문에 일부 기록이 빠질 수 있습니다.

예상 API 비용은 실제 청구액과 다를 수 있습니다.

## 개인정보 보호

HTML과 전체 JSON 파일은 비공개로 보관하세요. 순위표에 참여하려면 `my-year/token-year-2026.entry.json`만 검토한 뒤 제출하세요.

## 로컬 AI 어시스턴트용 프롬프트

파일 내용과 터미널 출력이 컴퓨터 밖으로 전송되지 않는 어시스턴트를 사용하세요. 그 외에는 명령어를 직접 실행하세요.

```text
https://github.com/Han-1413141/token-year의 가이드를 따라 내 컴퓨터에서 2026년 Token Year 보고서를 만들어 줘.
의존성을 확인하고 지원되는 로컬 세션을 오프라인에서 스캔한 다음 HTML을 열어 줘.
총 토큰 수, 가장 바빴던 날, 가장 많이 쓴 모델, 집계에서 빠진 부분을 요약해 줘.
내 데이터를 어디에도 보내지 말고 순위표에도 참여하지 마.
```

## 관련 프로젝트

[ModelCost](https://modelcost-ai.com/?lang=ko) · [소스 코드](https://github.com/Han-1413141/ModelCost)
