<!-- cover -->
# 프론트엔드 웹 개발 REPORT2 결과보고서

## 나들이 날씨 플래너 (Picnic Weather Planner)

| 항목 | 내용 |
|---|---|
| 과목명 | 프론트엔드 웹 개발 |
| 프로젝트명 | 나들이 날씨 플래너 (Picnic Weather Planner) |
| 학번 · 이름 | 2026001458 · 고진혁 |
| 저장소 URL | https://github.com/caravane0420/picnic-weather |
| 배포 URL | https://caravane0420.github.io/picnic-weather/ |
| 선택 항목 | S1 외부 라이브러리 · S2 비동기 통신·API 연동 · S3 상태 안내 · S4 jQuery 확장 (4개 모두) |
| 제출일 | 2026-12-15 |

<!-- pagebreak -->

# 1. 과제 조건 충족 요약

| 구분 | 항목 | 구현 내용 한 줄 | 관련 파일·함수 | 위치 |
|---|---|---|---|---|
| 필수 | R1 화면 및 기능 | 핵심 기능 5개: F1 도시 검색·필터, F2 날씨·나들이 지수·7일 예보, F3 즐겨찾기, F4 시간별 차트, F5 미세먼지 | index.html, css/style.css, js/*.js | 3-1 |
| 필수 | R2 jQuery | **핵심 기능의** 이벤트(input·click·keydown, 이벤트 위임)와 DOM 생성·변경(목록·카드·칩) | app.js bindEvents(), ui.js render…() | 3-2 |
| 필수 | R3 GitHub·배포 | 기능 단위 커밋 16회 이상(모든 커밋에 이유 본문), GitHub Pages 배포 | git log, 배포 URL | 4, 5 |
| 선택 | S1 외부 라이브러리 | Swiper(7일 예보, TOP 5 자동재생 배너), Chart.js(48시간 차트) | ui.js renderForecast(), chart.js | 3-3 |
| 선택 | S2 비동기 통신 | fetch(cities.json), Axios(Open-Meteo 날씨·대기질·20개 도시) | api.js | 3-4 |
| 선택 | S3 상태 안내 | 로딩 중·요청 실패·결과 없음·입력 오류·처리 완료 5종 구분 | ui.js show…(), effects.js toast() | 3-5 |
| 선택 | S4 jQuery 확장 | **필수 기능과 분리된** 시각효과 5종(토스트·게이지·slideToggle·별·다크 모드) | effects.js (이 파일에만 있음) | 3-6 |

**R2와 S4의 구분**: R2는 기능 자체(입력·클릭을 받아 목록과 카드를 만드는 코드, `app.js`·`ui.js`)이고, S4는 그 결과를 보여 주는 방식을 더한 효과(`effects.js`)입니다. `effects.js`를 빼도 검색·조회·즐겨찾기는 그대로 동작합니다.

# 2. 기획

**주제와 만든 이유**: 주말이나 공강 날에 놀러 갈 계획을 세울 때, 날씨 앱은 기온과 강수확률 숫자만 보여 주기 때문에 "그래서 언제 가면 좋은가"를 직접 따져야 합니다. 그래서 기온·비·바람·미세먼지를 **나들이 지수(0~100점)** 하나로 묶고, 이번 주 가장 좋은 날과 주말에 가기 좋은 도시를 추천하는 페이지를 만들었습니다.

**대상 사용자**: 주말·공강 날 나들이나 당일치기 여행을 계획하는 대학생. 기본 도시는 인덕대학교가 있는 서울 노원구입니다.

**화면 구성**: 왼쪽은 도시 찾기(F1), 오른쪽은 현재 날씨·지수(F2, F5), 7일 예보(F2), 48시간 차트(F4)이고, 위쪽에 즐겨찾기 칩(F3), 아래쪽에 주말 추천 TOP 5 배너가 있습니다(그림 1).

**나들이 지수 계산식**: 100점에서 시작해 최고기온이 15~25°C를 벗어난 1°C마다 −3점, 강수확률 × 0.5점, 풍속 20km/h 초과분 1km/h마다 −1점, 뇌우 −20점·눈 −10점, 오늘만 초미세먼지 보통 −5·나쁨 −20·매우나쁨 −35점을 빼고 0~100으로 자릅니다.

| ![그림 1. 메인 화면 (데스크톱 1280×800)](../screenshots/01-main-desktop.png){width=9.5cm} | ![그림 2. 모바일 화면 (375×812)](../screenshots/02-mobile.png){width=2.7cm} |
|---|---|

# 3. 구현

## 3-1. R1 화면 및 기능

① **요구사항**: HTML·CSS·JavaScript로 핵심 기능 3개 이상 구현

② **구현 내용과 동작 방식**: 사용자가 왼쪽 목록에서 도시를 찾고(F1) 누르면, 현재 날씨와 오늘의 나들이 지수, 7일 예보(F2), 48시간 차트(F4), 미세먼지(F5)가 한 번에 바뀝니다. ☆를 누르면 즐겨찾기 칩이 생기고 새로고침해도 유지됩니다(F3). 화면은 CSS Grid로 왼쪽 280px 패널 + 오른쪽 카드로 나누고, 768px 이하에서는 1단 세로 배치로 바꿨습니다. 그림 2처럼 375px 폭에서도 가로로 넘치지 않습니다.

③ **핵심 코드** (`css/style.css`)

```css
.layout { display: grid; grid-template-columns: 280px 1fr; gap: 20px; }
@media (max-width: 768px) { .layout { grid-template-columns: 1fr; } }  /* 모바일은 1단 */
```

④ **이 기술을 쓴 이유**: 기능마다 JS 파일을 나누고 파일마다 객체 하나(`const UI = {...}`)로 묶어, 빌드 도구 없이도 함수 이름이 겹치지 않고 기능 위치를 설명하기 쉽게 했습니다.

![그림 3. 주말 추천 도시 TOP 5 자동재생 배너](../screenshots/14-top5.png){width=7cm}

## 3-2. R2 jQuery (핵심 기능의 이벤트 처리 + DOM 조작)

① **요구사항**: 핵심 기능에 이벤트 처리와 DOM 조작을 모두 jQuery로 활용

② **구현 내용과 동작 방식**: 검색창에 글자를 칠 때마다 `input` 이벤트로 `applyFilter()`가 실행되어 이름·지역과 유형으로 걸러 낸 뒤, `renderCityList()`가 `<li>`를 새로 만듭니다. 유형 버튼, 도시, 즐겨찾기 칩, ☆, 새로고침, 다시 시도, 차트 탭은 모두 `click` 이벤트이고 키보드 사용자를 위해 `keydown`(Enter)도 받습니다. 페이지에서 `getElementById`, `addEventListener`, `innerHTML`은 쓰지 않았습니다.

③ **핵심 코드** (`js/app.js` `bindEvents()`, `js/ui.js` `renderCityList()`)

```js
$('#cityList').on('click', '.city-item', function () {    // 이벤트 위임
  selectCity($(this).attr('data-id'));
});
$.each(cities, function (index, city) {                    // DOM 생성
  const $item = $('<li>').addClass('city-item').attr('data-id', city.id);
  $('<span>').addClass('city-name').text(city.name).appendTo($item);  // .text()로 출력
  $list.append($item);
});
```

④ **이 기술을 쓴 이유**: 목록·칩·카드 안 버튼은 jQuery로 지웠다가 다시 그리는 요소라, 요소에 직접 이벤트를 걸면 다시 그릴 때 사라집니다. 그래서 9주차에 배운 **이벤트 위임**(`.on(이벤트, 선택자, 함수)`)을 썼습니다. 사용자 입력이 들어가는 곳은 `.html()` 대신 `.text()`를 써서 XSS를 막았습니다.

## 3-3. S1 외부 라이브러리 (Swiper, Chart.js)

① **요구사항**: jQuery 외 라이브러리를 실제 기능 구현에 활용

② **구현 내용과 동작 방식**: 7일 예보 카드는 Swiper로 드래그·화살표·페이지네이션으로 넘기고(그림 4), 화면 폭에 따라 1.4장 → 4장이 보입니다. 주말 TOP 5는 autoplay + loop Swiper 배너입니다(그림 3). 시간별 차트는 Chart.js로 기온은 선, 강수확률은 막대로 그리고 탭으로 바꿉니다(그림 5).

③ **핵심 코드** (`js/ui.js` `renderForecast()`, `js/chart.js` `draw()`)

```js
if (UI.forecastSwiper === null) {        // 슬라이드를 다 넣은 "뒤에" 한 번만 생성
  UI.forecastSwiper = new Swiper('.forecast-swiper', { slidesPerView: 1.4, … });
} else {
  UI.forecastSwiper.update();             // 도시가 바뀌면 새로 만들지 않고 갱신
}
HourlyChart.chart.data.datasets = [dataset]; // Chart.js: 인스턴스 하나, 데이터만 교체
HourlyChart.chart.update();
```

④ **이 기술을 쓴 이유**: 7개 카드를 한 줄에 다 넣으면 모바일에서 너무 작아져서 12주차의 Swiper로 터치 슬라이드를 만들었습니다. 48개 숫자는 표보다 그래프가 변화를 보기 쉬워 11주차의 Chart.js를 썼습니다. 같은 canvas에 `new Chart`를 반복하면 "Canvas is already in use" 오류가 나므로 인스턴스를 재사용했습니다.

| ![그림 4. 7일 예보 Swiper (두 번째 슬라이드로 넘긴 상태, 금요일이 베스트 데이)](../screenshots/08-swiper.png){width=7.6cm} | ![그림 5. Chart.js 강수확률 탭](../screenshots/09b-chart-rain.png){width=7.6cm} |
|---|---|

## 3-4. S2 비동기 통신·API 연동 (fetch, Axios)

① **요구사항**: fetch 또는 Axios로 외부 API나 JSON 파일을 조회하고 결과를 화면에 출력

② **구현 내용과 동작 방식**: 페이지를 열면 fetch로 저장소의 `data/cities.json`(실제 좌표가 들어 있는 도시 20곳)을 읽어 목록을 만듭니다. 도시를 누르면 Axios로 Open-Meteo 날씨 API와 대기질 API를 동시에 요청합니다. TOP 5 배너는 20개 도시 좌표를 쉼표로 이어 **요청 한 번**으로 받습니다.

③ **핵심 코드** (`js/api.js` `loadCities()`, `getWeather()`)

```js
const response = await fetch(CONFIG.CITIES_URL);          // ./data/cities.json
if (!response.ok) { throw new Error('도시 목록 파일을 불러오지 못했어요 …'); } // 404도 직접 확인
const res = await axios.get(CONFIG.WEATHER_URL, {
  params: { latitude: city.lat, longitude: city.lon, timezone: 'Asia/Seoul', … },
  timeout: CONFIG.REQUEST_TIMEOUT
});
```

④ **이 기술을 쓴 이유**: 저장소 안의 단순한 JSON은 10주차의 fetch로 충분합니다. 외부 API는 파라미터가 많아 11주차 Axios의 `params` 객체가 읽기 쉽고, 오류 응답을 자동으로 catch로 보내 주며 `timeout`도 걸 수 있어 Axios를 썼습니다. API 키가 필요 없는 Open-Meteo를 골라 저장소에 비밀 값을 넣지 않았습니다.

## 3-5. S3 상태 안내 (5종)

① **요구사항**: 로딩 중, 요청 실패, 결과 없음, 입력 오류, 처리 완료 등 2종 이상 구분 표시

② **구현 내용과 동작 방식**: 5가지 상태를 서로 다른 모양으로 보여 줍니다. 네트워크가 정상이면 로딩·실패 화면을 보기 어려워서, 주소 뒤에 `?demo=error` / `?demo=slow`를 붙이면 일부러 실패하거나 1.5초 늦게 응답하는 **시연용 demo 모드**를 만들었습니다(화면 위에 노란 안내 띠 표시).

| 상태 | 발생 조건 | 표시 방식 |
|---|---|---|
| 로딩 중 (그림 6) | 날씨 API 요청 중 | 하늘색 박스 + 회전 스피너 + "○○ 날씨를 불러오는 중…" |
| 요청 실패 (그림 7) | Axios/fetch 오류, 오프라인 | 빨간 박스 + 원인 문구 + **다시 시도** 버튼 |
| 결과 없음 (그림 8) | 검색·필터 결과 0개 | 🔍 + "'ㅋㅋㅋ'에 맞는 도시가 없어요" + 지우기 버튼 |
| 입력 오류 (그림 9) | 특수문자만 입력, 20자 초과 | 입력창 빨간 테두리 + 아래 빨간 안내 문구 |
| 처리 완료 (그림 10) | 날씨 조회 성공, 즐겨찾기 추가/삭제 | 오른쪽 아래 토스트 (2초 뒤 사라짐) |

③ **핵심 코드** (`js/app.js` `loadWeather()`)

```js
UI.showLoading(city.name);                                  // 로딩 중
try {
  const data = await WeatherAPI.getWeather(city);           // (대기질 요청은 생략)
  if (myRequestId !== App.requestId) return;                // 늦게 온 이전 응답은 버림
  UI.renderCurrent(city, data, App.favorites.includes(city.id), air);  // … 예보·차트도 그림
  Effects.toast('✅ ' + city.name + ' 날씨를 업데이트했어요'); // 처리 완료
} catch (error) { UI.showError(WeatherAPI.getErrorMessage(error)); } // 요청 실패
finally { if (myRequestId === App.requestId) { UI.hideLoading(); } }  // 로딩 해제
```

④ **이 기술을 쓴 이유**: 11주차 `try/catch/finally`를 쓰면 성공하든 실패하든 로딩 표시를 한 곳(`finally`)에서 해제할 수 있습니다. 도시를 빠르게 여러 번 바꿀 때 늦게 도착한 이전 응답이 화면을 덮지 않도록 요청 번호(`requestId`)를 비교했습니다.

| ![그림 6. 로딩 중 (?demo=slow, 화면 윗부분)](images/05-loading-crop.png){width=8cm} | ![그림 7. 요청 실패 (?demo=error, 화면 윗부분)](images/06-error-crop.png){width=8cm} |
|---|---|

| ![그림 8. 결과 없음](../screenshots/03-no-result.png){width=3.0cm} | ![그림 9. 입력 오류](../screenshots/04-input-error.png){width=3.0cm} | ![그림 10. 처리 완료 토스트 (화면 오른쪽 아래 부분)](images/07-toast-crop.png){width=7cm} |
|---|---|---|

## 3-6. S4 jQuery 확장 (필수 기능과 분리된 시각효과)

① **요구사항**: 필수 기능과 별개로 시각효과·체이닝 등을 활용한 추가 상호작용 1개 이상

② **구현 내용과 동작 방식**: `js/effects.js`의 `Effects` 객체에만 효과 5개를 모았습니다. ① 토스트(처리 완료 알림) ② 나들이 지수 게이지가 0에서 점수까지 차오르고 숫자도 카운트업 ③ "계산 기준 보기" 버튼으로 기준 패널을 펼치고 접기(그림 11) ④ 즐겨찾기 별이 톡 커졌다 돌아오기 ⑤ 다크 모드 전환(설정은 localStorage에 저장, 그림 12).

③ **핵심 코드** (`js/effects.js`)

```js
toast: function (message) {                  // 메서드 체이닝
  $('#toast').finish().text(message).fadeIn(200).delay(2000).fadeOut(400);
},
animateGauge: function (score) {
  $fill.stop(true).css('width', '0%').animate({ width: score + '%' }, 800);
  $({ value: 0 }).animate({ value: score }, {  // 화면에 없는 객체의 숫자를 animate
    duration: 800, step: function (now) { $number.text(Math.round(now)); } });
},
```

④ **이 기술을 쓴 이유**: 9주차의 jQuery 효과 메서드와 체이닝으로 짧은 코드로 움직임을 만들 수 있습니다. 예를 들어 즐겨찾기를 **추가하는 것**은 R2(`app.js toggleFavorite()`)이고, 그때 **별이 커지고 토스트가 뜨는 것**은 S4(`popStar()`, `toast()`)입니다. 두 코드는 파일부터 다릅니다.

| ![그림 11. 계산 기준 보기를 펼친 상태 (slideToggle)](../screenshots/11-criteria.png){width=4.2cm} | ![그림 12. 다크 모드](../screenshots/15-dark-mode.png){width=5.0cm} |
|---|---|

# 4. 개발 과정과 커밋 이력

**개발 과정**: 계획은 4일에 나눠 진행하는 것이었지만, 실제로는 제출일인 12월 15일 하루에 Claude Code와 함께 단계별로 진행했습니다(00:09 ~ 01:34, 한국 시간). 커밋 시간을 바꾸는 등 이력을 조작하지 않았고, 아래 표의 시각이 실제 기록입니다. GitHub 커밋 목록(5장의 그림 13)은 UTC 기준이라 날짜가 "Dec 14"로 보입니다.

| 해시 | 시각 | 커밋 메시지 제목 | 관련 항목 |
|---|---|---|---|
| 3060d44 | 00:09 | chore: 프로젝트 기본 구조와 라이브러리 CDN 설정 | R1, R3 |
| 384b2ab | 00:10 | feat: 메인 레이아웃과 반응형 스타일 구성 | R1 |
| b4c5b20 | 00:12 | feat: 도시 목록 JSON 조회와 jQuery 검색·필터 기능 구현 | R1, R2, S2, S3 |
| ae0b532 | 00:14 | feat: Axios로 Open-Meteo 현재 날씨 조회 및 로딩·오류 상태 표시 | R2, S2, S3 |
| aaaa9b2 | 00:15 | feat: 나들이 지수 계산과 Swiper 7일 예보 슬라이더 추가 | R1, S1 |
| 5344567 | 00:16 | feat: Chart.js 시간별 기온·강수확률 차트와 탭 전환 구현 | R2, S1 |
| a66d751 | 00:17 | feat: localStorage 기반 즐겨찾기와 마지막 조회 도시 저장 | R1, R2 |
| ccec255 | 00:19 | feat: jQuery 시각효과(토스트·게이지·슬라이드) 추가 | S4, S3 |
| 3e4e45d | 00:21 | feat: 미세먼지 정보 표시와 다크 모드 추가 | R1, S2, S4 |
| 82b44fc | 00:21 | feat: 시연용 demo 모드와 키보드 접근성 추가 | S3, R2 |
| 7f18bf7 | 00:22 | fix: 선택한 도시가 목록 아래에 숨어 보이지 않던 문제 수정 | R2 |
| 594575f | 00:23 | feat: 이번 주 추천 도시 TOP 5 자동재생 배너 추가 | S1, S2 |
| 3c3bd7f | 01:32 | fix: 연속으로 뜬 토스트가 일찍 사라지던 문제 수정 | S4 |
| e6406cb | 01:34 | docs: README와 과제 조건 체크리스트, 코드 해설 문서 작성 | R3 |

**커밋 메시지 작성 원칙** (이 표 이후에 보고서 커밋과 `v1.0` 태그가 있음): 제목은 `타입: 무엇을 했는지`(feat 기능, fix 버그 수정, docs 문서, chore 설정)로 쓰고, **모든 커밋 본문**에 "왜(필요한 이유) / 어떻게(사용한 기술·함수) / 관련 과제 항목"을 적어 메시지만 보고도 변경 목적을 알 수 있게 했습니다. 커밋 하나에는 논리적인 변경 하나만 담았고, `fix` 커밋은 실제로 발견해 재현한 버그에만 썼습니다.

# 5. 배포

`gh repo create picnic-weather --public --source=. --push`로 공개 저장소를 만들고, GitHub Pages를 **main 브랜치 / (root)** 로 설정했습니다. 커밋을 push할 때마다 Actions의 `pages build and deployment`가 자동으로 다시 배포합니다(그림 14). 배포 후 모든 파일이 HTTP 200으로 응답하고, 배포 주소에서 콘솔 오류 없이 동작하는 것을 확인했습니다.

**배포 URL**: https://caravane0420.github.io/picnic-weather/

**상대 경로를 쓴 이유**: Pages 주소는 `https://아이디.github.io/저장소명/`처럼 저장소 이름이 경로에 붙습니다. `/css/style.css`처럼 `/`로 시작하면 `github.io/css/style.css`를 찾아 404가 나므로, 모든 경로를 `./css/style.css`처럼 상대 경로로 썼습니다. Pages는 대소문자를 구분하므로 파일명도 모두 소문자로 통일했습니다.

| ![그림 13. GitHub 저장소 커밋 목록 (UTC 기준 날짜)](images/12-github-commits-crop.png){width=8.2cm} | ![그림 14. GitHub Actions의 Pages 배포 기록](images/13-github-actions-crop.png){width=7.6cm} |
|---|---|

저장소 Settings > Pages에서도 main 브랜치 / (root)로 배포되어 "Your site is live" 상태인 것을 확인했습니다(그림 15).

![그림 15. 저장소 Settings > Pages 화면 (학생이 직접 캡처)](images/16-github-pages-settings-crop.png){width=8cm}

# 6. 문제 해결 및 AI 활용 경험

## 6-1. 문제 해결 사례 1: 연속으로 뜬 토스트가 일찍 사라짐

**문제 상황**: 배포 주소에서 캡처를 찍는데, 첫 토스트가 남아 있을 때 강릉을 누르자 새 토스트 "강릉 날씨를 업데이트했어요"가 1초 만에 사라졌습니다.

**원인 분석**: A 토스트를 띄우고 1.5초 뒤 B를 띄워 보니, B는 3.7초까지 보여야 하는데 A의 `delay(2000)`가 끝나는 2.7초쯤 사라졌습니다. `.stop(true, true)`는 대기열은 비우지만 A의 `delay()` 타이머는 남겨 두어, 그 타이머가 B의 fadeOut을 일찍 시작시킨 것이었습니다.

**해결 방법**: `.finish()`로 바꾸자 진행 중인 효과와 delay가 모두 끝나서, 같은 조건에서 B가 2.1초까지 보이고 2.8초에 사라졌습니다.

```js
$('#toast').stop(true, true).text(message).fadeIn(200).delay(2000).fadeOut(400); // 수정 전
$('#toast').finish().text(message).fadeIn(200).delay(2000).fadeOut(400);         // 수정 후
```

**배운 점**: `delay()`는 대기열 안의 타이머라 `stop()`만으로는 정리되지 않을 수 있고, 효과를 연달아 실행하는 경우는 따로 시험해야 한다는 것을 배웠습니다.

## 6-2. 문제 해결 사례 2: 선택한 도시가 목록 스크롤 밖에 숨음

서귀포를 마지막으로 보고 새로고침하면 선택(강조)은 됐지만 목록의 1411px 아래에 있어 보이지 않았습니다. `markSelectedCity()`가 클래스만 붙이고 스크롤은 두었기 때문이라, 보이는 범위 밖이면 목록의 `scrollTop`을 옮기는 `UI.scrollListTo()`를 추가했습니다.

나머지 사례 4건은 저장소의 `docs/dev-log.md`에 있습니다.

## 6-3. AI 활용

**도구**: Claude Code (Anthropic, 모델 Claude Opus 5.5), 2026-12-15 사용.

**목적**: 과제 조건을 정리한 작업 지시서를 만들어 Claude Code에 맡겼고, Claude Code가 기획 정리, 전체 코드 구현(HTML·CSS·JS), 단계별 커밋 메시지 작성, GitHub 저장소 생성·Pages 배포, 테스트와 화면 캡처, 문서(README·체크리스트·코드 해설·개발 기록)와 이 보고서 초안 작성을 했습니다. 학번·이름 등 정보 제공, GitHub 로그인, 진행 방식 결정, Settings > Pages 화면 캡처는 학생이 직접 했습니다.

**반영 내용**: Claude Code가 만든 코드·문서·커밋 메시지는 고치지 않고 그대로 사용했습니다. 제가 직접 정한 것은 학번·이름, 저장소 이름(picnic-weather), 커밋 작성자(기존 git 설정 유지), GitHub 연결 방식(gh CLI), 중간 확인 없이 끝까지 진행하는 방식입니다. GitHub 로그인은 Claude Code 쪽 터미널에서 끝나지 않아 제 PowerShell에서 직접 했습니다. 이 6-3장의 반영 내용·검증 과정과 7장 결론도 제 요청으로 Claude Code가 이번 작업에서 실제로 있었던 일을 바탕으로 썼습니다.

**검증 과정**: Settings > Pages 화면에서 사이트가 배포된 상태를 직접 확인했습니다(그림 15). 기능은 Claude Code가 배포 주소에서 헤드리스 브라우저로 자동 테스트 21개(검색·필터, 빠른 도시 전환, Swiper·차트, 즐겨찾기 유지, 효과, demo 모드, 375px 모바일, 콘솔 오류)를 실행해 확인했고, 20개가 통과했습니다. 남은 1개("바다" + "제" 검색)는 지역이 "제주"인 서귀포가 결과에 나오는 것이 맞는데 테스트 기대값을 잘못 적은 경우였습니다.

# 7. 결론 및 느낀 점

이번 과제에서 날씨 API 데이터를 나들이 지수라는 하나의 점수로 바꿔 보여 주는 페이지를 만들고 GitHub Pages로 배포했습니다. 구현하면서 중요했던 점은 다시 그려지는 요소에는 이벤트 위임을 써야 한다는 것, 비동기 요청은 try/catch/finally로 로딩과 실패를 반드시 처리해야 한다는 것, 라이브러리 인스턴스는 새로 만들지 않고 재사용해야 한다는 것이었습니다. 토스트 버그처럼 한 번 실행할 때는 문제가 없다가 연달아 실행할 때만 생기는 문제도 있다는 것을 알게 됐습니다. 아쉬운 점은 겨울에는 기온 감점 때문에 대부분의 도시 점수가 낮게 나와(예: 강릉 19점) 추천이 덜 쓸모 있다는 점과, 제출일 하루에 AI에 맡겨 진행해서 코드를 직접 짜 본 경험은 적었다는 점입니다. 앞으로는 계절별 기준 조정, 도시 비교 기능, 사용자가 기준을 직접 바꾸는 설정을 추가하고, 코드 해설 문서로 코드를 하나씩 읽으며 직접 설명할 수 있게 하고 싶습니다.
