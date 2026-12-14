# 🌤️ 나들이 날씨 플래너 (Picnic Weather Planner)

가고 싶은 도시의 7일 날씨와 대기질을 보고, 직접 만든 **"나들이 지수"** 로 언제 어디로 놀러 가면 좋을지 추천해 주는 웹페이지입니다.

- **배포 URL**: https://caravane0420.github.io/picnic-weather/
- **저장소**: https://github.com/caravane0420/picnic-weather
- 과목: 프론트엔드 웹 개발 — REPORT2 (웹 페이지 개발 자유주제)
- 만든 사람: **2026001458 고진혁**

![메인 화면](docs/screenshots/01-main-desktop.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| F1 도시 검색·필터 | `data/cities.json`의 20개 도시를 이름·지역으로 실시간 검색, 유형(도심/바다/산·자연) 필터 |
| F2 날씨 + 나들이 지수 | 현재 날씨 카드(기온·체감·습도·바람), 0~100점 나들이 지수 게이지, 7일 예보 슬라이더, "이번 주 베스트 데이" |
| F3 즐겨찾기 | ☆ 버튼으로 즐겨찾기, 상단 칩으로 바로 이동·삭제, 마지막으로 본 도시 기억 (localStorage) |
| F4 시간별 차트 | 앞으로 48시간 기온(선)·강수확률(막대) 차트, 탭 전환 |
| F5 미세먼지 | PM10·PM2.5와 환경부 기준 등급, 오늘의 나들이 지수에 반영 |
| F7 주말 추천 TOP 5 | 20개 도시의 토·일 평균 지수로 순위를 매겨 자동재생 배너로 표시 |
| 효과 | 처리 완료 토스트, 게이지 애니메이션, 계산 기준 펼치기, 별 효과, 다크 모드 |

### 나들이 지수 계산 기준
100점에서 시작 → 최고기온이 15~25°C를 벗어난 1°C마다 −3점, 강수확률 × 0.5점, 풍속 20km/h 초과분 1km/h마다 −1점, 뇌우 −20점 / 눈 −10점, 오늘만 초미세먼지 보통 −5 / 나쁨 −20 / 매우나쁨 −35점. (0~100점으로 자름)

## 사용 기술과 이유

| 기술 | 쓰는 곳 | 이유 |
|---|---|---|
| jQuery 3.7.1 | 모든 이벤트 처리와 DOM 생성·변경 | 이벤트 위임(`.on`)과 메서드 체이닝으로 코드가 간결함 (9주차) |
| Axios | Open-Meteo 날씨·대기질 API | `params` 객체, JSON 자동 변환, 오류 응답을 `catch`로 처리 (11주차) |
| fetch | 저장소의 `data/cities.json` | 로컬 JSON은 라이브러리 없이 충분 (10주차) |
| Chart.js 4 | 시간별 기온·강수확률 차트 | 숫자 배열을 한눈에 보이는 그래프로 (11주차) |
| Swiper 11 | 7일 예보 슬라이더, TOP 5 자동재생 배너 | 모바일 터치·반응형 슬라이드 (12주차) |
| GitHub Pages | 배포 | 서버 없이 정적 사이트 무료 배포 (13주차) |

빌드 도구·프레임워크 없이 순수 HTML/CSS/JavaScript와 CDN `<script>`만 사용했습니다. API 키가 필요 없는 공개 API만 씁니다.

## 과제 조건 충족 요약

| 구분 | 항목 | 구현 | 관련 파일 |
|---|---|---|---|
| 필수 | R1 화면 및 기능 | 핵심 기능 F1~F5 (+F7) | 전체 |
| 필수 | R2 jQuery | 검색 `input`, 필터·도시·칩·별 `click` 이벤트(이벤트 위임) + 목록·카드·칩 DOM 생성 | `js/app.js` `bindEvents()`, `js/ui.js` |
| 필수 | R3 GitHub·배포 | 단계별 커밋(모든 커밋에 이유 본문), GitHub Pages 배포 | `git log`, 배포 URL |
| 선택 | S1 외부 라이브러리 | Swiper(예보·배너), Chart.js(시간별 차트) | `js/ui.js`, `js/chart.js` |
| 선택 | S2 비동기 통신 | fetch(cities.json), Axios(Open-Meteo 3종 요청) | `js/api.js` |
| 선택 | S3 상태 안내 | 로딩 중 / 요청 실패 / 결과 없음 / 입력 오류 / 처리 완료 5종 | `js/ui.js`, `js/effects.js` |
| 선택 | S4 jQuery 확장 | 토스트·게이지·slideToggle·별·다크 모드 (필수 기능과 분리) | `js/effects.js` |

자세한 내용: [과제 조건 체크리스트](docs/requirements-checklist.md) · [코드 해설](docs/code-walkthrough.md) · [개발 기록](docs/dev-log.md)

## 화면

| 모바일 | 요청 실패 (`?demo=error`) | 로딩 (`?demo=slow`) |
|---|---|---|
| ![모바일](docs/screenshots/02-mobile.png) | ![실패](docs/screenshots/06-error.png) | ![로딩](docs/screenshots/05-loading.png) |

## 폴더 구조

```
picnic-weather/
├── index.html
├── css/style.css
├── js/
│   ├── config.js     # API 주소, 날씨 코드 표, 상수
│   ├── storage.js    # localStorage (즐겨찾기, 마지막 도시, 테마)
│   ├── api.js        # fetch(cities.json), Axios(날씨·대기질), demo 모드
│   ├── score.js      # 나들이 지수 계산 (순수 함수)
│   ├── ui.js         # jQuery 화면 그리기 + 상태 안내
│   ├── chart.js      # Chart.js 생성/업데이트
│   ├── effects.js    # S4 jQuery 시각효과
│   └── app.js        # 시작점, 이벤트 연결, 흐름 제어
├── data/cities.json  # 도시 20곳 (실제 좌표)
└── docs/             # 체크리스트, 코드 해설, 개발 기록, 보고서, 캡처
```

## 로컬에서 실행하기

`index.html`을 더블클릭해서 `file://`로 열면 브라우저 보안 정책 때문에 `fetch('./data/cities.json')`이 막힙니다. 간단한 로컬 서버로 여세요.

```bash
python -m http.server 5500
# 브라우저에서 http://localhost:5500 접속
```
VS Code를 쓴다면 Live Server 확장으로 열어도 됩니다.

## 시연용 demo 모드

주소 뒤에 붙이면 상태 안내 화면을 일부러 볼 수 있습니다. (화면 위에 노란 안내 띠가 표시됨)

| 주소 | 동작 |
|---|---|
| `?demo=error` | 날씨 API 주소를 일부러 틀리게 해서 **요청 실패** 안내 + 다시 시도 버튼 표시 |
| `?demo=slow` | 요청 전 1.5초 기다려서 **로딩 중** 화면을 볼 수 있음 |

예: https://caravane0420.github.io/picnic-weather/?demo=error

## 데이터 출처

- 날씨·대기질 데이터: [Open-Meteo.com](https://open-meteo.com/) (Weather Forecast API, Air Quality API) — CC BY 4.0
- 도시 좌표: Open-Meteo Geocoding API로 확인
- 날씨 아이콘은 이모지, 그 밖의 이미지·로고는 사용하지 않았습니다.

## AI 활용

이 프로젝트의 기획 정리, 코드 구현, 문서 초안 작성에 **Claude Code**(Anthropic)를 사용했습니다.
자세한 활용 내용과 검증 과정은 결과보고서의 "문제 해결 및 AI 활용 경험"에 적었습니다.
