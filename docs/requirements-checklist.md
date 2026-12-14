# 과제 조건 체크리스트 (REPORT2)

과제 채점 조건마다 **무엇을 구현했는지 / 어느 파일·함수에 있는지 / 어떻게 확인하는지**를 정리했습니다.

> R2(필수 jQuery)와 S4(jQuery 확장)는 **서로 다른 코드**입니다.
> - R2 = 핵심 기능(F1~F3)의 이벤트 처리와 DOM 생성: `js/app.js`의 `bindEvents()` + `js/ui.js`
> - S4 = 핵심 기능과 분리된 시각효과: `js/effects.js`의 `Effects` 객체에만 있음 (이 파일을 빼도 핵심 기능은 동작)

## 필수 항목

| 코드 | 요구사항 | 구현 내용 | 파일 · 함수 | 확인 방법 |
|---|---|---|---|---|
| R1 | HTML·CSS·JS로 핵심 기능 3개 이상 | F1 도시 검색·유형 필터<br>F2 날씨 조회 + 나들이 지수 + 7일 예보<br>F3 즐겨찾기·마지막 도시 기억<br>F4 시간별 차트, F5 미세먼지 | `index.html`, `css/style.css`, `js/*.js` | 페이지를 열고 도시 검색 → 클릭 → 날씨·예보·차트 확인, ☆ 눌러 즐겨찾기 |
| R2 | 핵심 기능에 jQuery 이벤트 처리 + DOM 조작 | **이벤트**: `input`(검색), `click`(유형 필터·도시·칩·별·새로고침·다시 시도·차트 탭), `keydown`(키보드 선택). 동적 요소는 이벤트 위임 `$('#cityList').on('click', '.city-item', …)`<br>**DOM**: `$('<li>').addClass().text().appendTo()`로 목록·카드·칩·슬라이드 생성, `.empty()`, `.addClass/.removeClass`, `.attr()` | `js/app.js` `bindEvents()`, `applyFilter()`, `toggleFavorite()`<br>`js/ui.js` `renderCityList()`, `renderCurrent()`, `renderFavorites()`, `renderForecast()`, `markSelectedCity()` | 검색창에 "강" 입력 → 목록이 바로 바뀜, 도시 클릭 → 강조 + 날씨 카드 새로 그려짐 |
| R3 | 의미 있는 커밋 3회 이상 + GitHub Pages 배포 | 단계별 커밋(모든 커밋에 "왜/어떻게/관련 항목" 본문), `main` 브랜치 루트를 GitHub Pages로 배포, 모든 경로를 상대 경로(`./css/...`)로 작성 | `git log`, 저장소 Settings → Pages | `git log --oneline`, 배포 URL 접속 |

## 선택 항목 (4개 모두 구현)

| 코드 | 요구사항 | 구현 내용 | 파일 · 함수 | 확인 방법 |
|---|---|---|---|---|
| S1 | 외부 라이브러리를 실제 기능에 활용 | **Swiper 11**: 7일 예보 슬라이더(드래그·화살표·페이지네이션), 주말 TOP 5 자동재생 배너(autoplay + loop)<br>**Chart.js 4**: 48시간 기온(선)·강수확률(막대) 차트, 탭 전환 시 인스턴스 재사용 + `update()` | `js/ui.js` `renderForecast()`, `renderTop5()`<br>`js/chart.js` `HourlyChart.draw()`, `setMode()` | 예보 카드를 드래그, 차트의 "강수확률" 탭 클릭, 페이지 아래 TOP 5 배너가 자동으로 넘어감 |
| S2 | fetch/Axios로 API·JSON 조회 후 출력 | **fetch**: 저장소의 `data/cities.json`(도시 20곳)<br>**Axios**: Open-Meteo 날씨 API, 대기질 API, 여러 도시 한 번에 조회 | `js/api.js` `loadCities()`(fetch), `getWeather()`, `getAirQuality()`, `getWeeklyForAll()`(Axios) | 개발자 도구 Network 탭에서 `cities.json`, `forecast`, `air-quality` 요청 확인 |
| S3 | 상태 안내 2종 이상 구분 표시 | 5종을 서로 다른 모양으로 표시 (아래 표) | `js/ui.js` `showLoading()`, `showError()`, `showNoResult()`, `showInputError()` / `js/effects.js` `toast()` | 아래 표의 "확인 방법" |
| S4 | 필수 기능과 별개의 jQuery 시각효과 | ① 토스트 `fadeIn → delay → fadeOut` 체이닝 ② 지수 게이지 `animate({width})` + 숫자 카운트업 ③ 계산 기준 패널 `slideToggle` ④ 즐겨찾기 별 `animate` 체이닝 ⑤ 다크 모드 `fadeTo` 전환 | `js/effects.js` `toast()`, `animateGauge()`, `toggleCriteria()`, `popStar()`, `toggleTheme()` | 도시 클릭 → 게이지가 0부터 차오르고 오른쪽 아래 토스트, "계산 기준 보기" 클릭, 헤더 "다크 모드" 클릭 |

### S3 상태 안내 5종

| 상태 | 발생 조건 | 표시 방식 | 확인 방법 |
|---|---|---|---|
| 로딩 중 | 날씨 API 요청 중 | 하늘색 박스 + 회전 스피너 + "○○ 날씨를 불러오는 중…", 카드 영역 반투명 | 주소 뒤에 `?demo=slow` |
| 요청 실패 | Axios/fetch 오류 (오프라인이면 "인터넷 연결을 확인해 주세요") | 빨간 테두리 박스 + 원인 문구 + **다시 시도** 버튼 | 주소 뒤에 `?demo=error` |
| 결과 없음 | 검색·필터 결과 0개 | 목록 자리에 🔍 + "'○○'에 맞는 도시가 없어요" + 검색어 지우기 버튼 | 검색창에 `ㅋㅋㅋ` |
| 입력 오류 | 특수문자만 입력, 20자 초과 | 입력창 빨간 테두리·배경 + 입력창 아래 작은 빨간 문구 | 검색창에 `@@@` |
| 처리 완료 | 날씨 조회 성공, 즐겨찾기 추가/삭제 | 오른쪽 아래 어두운 토스트(초록 막대) "강릉 날씨를 업데이트했어요" | 도시 클릭, ☆ 클릭 |

## 기술 제약 준수

| 제약 | 지킨 방법 |
|---|---|
| 빌드 도구·프레임워크 금지 | 순수 HTML/CSS/JS + CDN `<script>` 태그, `import` 문법 없음 |
| 서버 코드·API 키 금지 | 키가 필요 없는 Open-Meteo + 저장소 안 JSON만 사용 |
| 상대 경로 | `./css/style.css`, `./js/*.js`, `./data/cities.json` |
| DOM·이벤트는 jQuery | `getElementById`, `addEventListener`, `innerHTML`, `document.write` 사용 안 함 (Chart.js에 canvas를 넘길 때만 `$('#hourlyChart')[0]`) |
| 사용자 입력은 `.text()` | 검색어를 보여 주는 "결과 없음" 문구도 `.text()`로 넣음 |
| 외부 이미지 금지 | 날씨 아이콘은 이모지, 스피너·게이지는 CSS |
