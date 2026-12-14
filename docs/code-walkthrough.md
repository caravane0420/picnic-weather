# 코드 해설 (발표·보고서 준비용)

이 문서만 읽고도 코드 전체를 설명할 수 있도록, 파일별 역할과 핵심 함수의 동작을 쉬운 말로 정리했습니다.
괄호 안의 "○주차"는 수업에서 배운 내용과 연결되는 부분입니다.

---

## 1. 전체 흐름 한눈에 보기

```
페이지 열림
  └ $(document).ready  (app.js)
      ├ 저장된 테마 적용 (Effects.applyTheme)
      ├ 이벤트 연결 (bindEvents)
      └ startApp()
          ├ fetch로 data/cities.json 불러오기 (WeatherAPI.loadCities)   ← 10주차 fetch
          ├ 즐겨찾기 칩 그리기, 도시 목록 그리기 (applyFilter)
          ├ TOP 5 배너 계산 시작 (loadTop5, 기다리지 않음)
          └ 마지막 도시(없으면 서울 노원구) 선택 → selectCity()
                └ loadWeather(city)
                    ├ 로딩 표시 (UI.showLoading)
                    ├ Axios로 날씨 + 대기질 요청 (WeatherAPI.getWeather / getAirQuality) ← 11주차 Axios
                    ├ 나들이 지수 계산 (PicnicScore.buildDays → calc)
                    ├ 현재 날씨 카드 / 7일 예보 Swiper / 베스트 데이 / Chart.js 그리기
                    ├ 게이지 애니메이션 + 토스트 (Effects)
                    └ finally: 로딩 해제                                      ← 11주차 try/catch/finally
```

## 2. 파일별 역할

`index.html`에서 아래 순서로 불러옵니다. **뒤 파일이 앞 파일의 객체를 쓰기 때문에 순서가 중요합니다.**
각 파일은 `const WeatherAPI = { ... }`처럼 **객체 하나**로 묶여 있어서 함수 이름이 서로 겹치지 않습니다.

| 파일 | 객체 | 하는 일 |
|---|---|---|
| `config.js` | `CONFIG`, `WEATHER_CODES` | API 주소, 기본 도시, 날씨 코드 → 한국어·이모지 표 |
| `storage.js` | `AppStorage` | localStorage에 즐겨찾기·마지막 도시·테마 저장 |
| `api.js` | `WeatherAPI` | fetch(cities.json), Axios(날씨·대기질·여러 도시), demo 모드, 오류 문구 |
| `score.js` | `PicnicScore` | 나들이 지수 계산 (화면을 건드리지 않는 순수 함수) |
| `ui.js` | `UI` | jQuery로 화면 그리기, 상태 안내(로딩·실패·결과 없음·입력 오류) |
| `chart.js` | `HourlyChart` | Chart.js 차트 생성·갱신 |
| `effects.js` | `Effects` | **S4 전용** jQuery 시각효과 |
| `app.js` | `App` + 함수들 | 시작점, 이벤트 연결, 흐름 제어 |

## 3. 핵심 코드 설명

### 3-1. 도시 검색·필터 (F1) — `app.js` `applyFilter()`, `ui.js` `renderCityList()`

1. 검색창에 글자를 칠 때마다 `input` 이벤트가 발생 → `applyFilter()` 실행 (9주차 jQuery 이벤트)
2. `validateKeyword()`로 검사: 20자 초과이거나 한글·영문·숫자가 하나도 없으면(예: `@@@`) **입력 오류** 표시 후 중단
3. `App.cities.filter(...)`로 "유형이 맞고 + 이름이나 지역에 검색어가 들어 있는" 도시만 남김
4. 0개면 `UI.showNoResult()` (**결과 없음**), 아니면 `UI.renderCityList()`로 `<li>`를 새로 만듦

**이벤트 위임이 필요한 이유** (9주차): `<li>`는 검색할 때마다 `.empty()`로 지우고 새로 만듭니다.
`$('.city-item').on('click', ...)`처럼 요소에 직접 걸면 새로 만든 `<li>`에는 이벤트가 없습니다.
그래서 **절대 지워지지 않는 부모** `#cityList`에 이벤트를 걸고, 클릭된 것이 `.city-item`일 때만 실행되게 합니다.

```js
$('#cityList').on('click', '.city-item', function () {
  selectCity($(this).attr('data-id'));   // $(this) = 실제로 클릭된 <li>
});
```

### 3-2. 날씨 조회와 상태 안내 (F2, S2, S3) — `app.js` `loadWeather()`

```js
App.requestId = App.requestId + 1;        // 이번 요청 번호
const myRequestId = App.requestId;
UI.showLoading(city.name);                // 로딩 중
try {
  const data = await WeatherAPI.getWeather(city);
  if (myRequestId !== App.requestId) return;   // 그 사이 다른 도시를 눌렀으면 버림
  ... 화면 그리기 ...
} catch (error) {
  UI.showError(WeatherAPI.getErrorMessage(error));   // 요청 실패 + 다시 시도 버튼
} finally {
  UI.hideLoading();                       // 성공·실패 상관없이 로딩 해제
}
```

- **requestId**: 도시를 빠르게 A → B로 바꾸면 A의 응답이 B보다 늦게 올 수도 있습니다. 번호를 비교해서 마지막 요청의 응답만 화면에 그립니다.
- **대기질은 실패해도 괜찮게**: `getAirQuality(city).catch(() => null)`로 실패를 `null`로 바꿔서 날씨는 정상 표시, 미세먼지 칸만 "정보 없음".

### 3-3. 나들이 지수 (F2) — `score.js` `PicnicScore.calc()`

100점에서 시작해서 감점합니다. 같은 값을 넣으면 항상 같은 결과가 나오는 **순수 함수**라서 설명·검증이 쉽습니다.

| 조건 | 감점 |
|---|---|
| 최고기온이 15~25°C 밖 | 벗어난 1°C마다 3점 |
| 강수확률 | 확률 × 0.5 |
| 최대풍속 20km/h 초과 | 초과 1km/h마다 1점 |
| 뇌우 / 눈 | 20점 / 10점 |
| 초미세먼지(오늘만) 보통 / 나쁨 / 매우나쁨 | 5 / 20 / 35점 |

예: 최고 6°C, 강수 2%, 바람 10km/h → 100 − (15−6)×3 − 2×0.5 = 72점 → "좋아요 🙂"

`buildDays()`는 Open-Meteo가 주는 "항목별 배열"(`temperature_2m_max: [6, 7, ...]`)을 "하루 = 객체 하나" 배열로 바꾸고 점수를 붙입니다.

### 3-4. 7일 예보 Swiper (S1) — `ui.js` `renderForecast()` (12주차)

- jQuery로 `.swiper-slide` 7개를 **먼저** 넣고, 그 **다음에** `new Swiper(...)`를 만듭니다. (Swiper는 만들어질 때 슬라이드 개수를 셈)
- 도시가 바뀌면 `new Swiper`를 또 하지 않고, 슬라이드만 바꾼 뒤 `swiper.update()` + `slideTo(0)`.
- `breakpoints`로 화면 폭에 따라 한 번에 보이는 카드 수를 1.4 → 2.3 → 3 → 4장으로 늘립니다.

### 3-5. 시간별 차트 (F4, S1) — `chart.js` (11주차)

- `setData()`가 hourly 배열에서 "지금 시각부터 48칸"을 잘라 둡니다.
- 차트는 **처음 한 번만** `new Chart()`로 만들고, 이후엔 `chart.data`를 바꾸고 `chart.update()`만 호출합니다. (같은 canvas에 `new Chart`를 또 하면 "Canvas is already in use" 오류)
- 탭 버튼 → `setMode('rain')` → 기온(line) dataset을 강수확률(bar) dataset으로 바꿔 `update()`.
- Chart.js는 jQuery 객체가 아니라 실제 DOM 요소가 필요해서 `$('#hourlyChart')[0]`로 꺼내 넘깁니다.

### 3-6. 즐겨찾기 (F3) — `app.js` `toggleFavorite()`, `storage.js`

- 즐겨찾기는 도시 id 배열(`["seoul-nowon", "gangneung"]`)로 관리합니다.
- localStorage는 문자열만 저장할 수 있어서 `JSON.stringify`로 바꿔 저장하고 `JSON.parse`로 읽습니다.
- 칩의 이름 버튼 / × 버튼, 카드의 ☆ 버튼도 매번 새로 그려지는 요소라 모두 이벤트 위임을 씁니다.

### 3-7. jQuery 시각효과 (S4) — `effects.js`

**필수 기능과 분리**하려고 이 파일에만 모았습니다. 이 파일의 효과를 빼도 검색·조회·즐겨찾기는 그대로 동작합니다.

| 효과 | 코드 | 설명 |
|---|---|---|
| 토스트 | `.finish().text(msg).fadeIn(200).delay(2000).fadeOut(400)` | 메서드 체이닝. `finish()`는 이전 토스트의 효과와 delay를 모두 끝내서 새 토스트가 2초를 온전히 보이게 함 (처음엔 `stop(true, true)`를 썼다가 버그를 고침, dev-log 6번) |
| 게이지 | `.css('width','0%').animate({ width: score + '%' }, 800)` | 0에서 점수까지 막대가 차오름 |
| 카운트업 | `$({ value: 0 }).animate({ value: score }, { step: ... })` | 화면에 없는 객체의 숫자를 animate하고, 매 순간 그 값을 글자로 씀 |
| 계산 기준 | `$('#criteriaPanel').slideToggle(300, callback)` | 펼친 뒤 버튼 문구를 "닫기 ▲"로 바꿈 |
| 별 효과 | `.animate({fontSize:'36px'},120).animate({fontSize:'26px'},180)` | 애니메이션 두 개를 이어 붙이면 순서대로 실행 |
| 다크 모드 | `.fadeTo(150, 0.2, 테마변경).fadeTo(250, 1)` | 살짝 어두워졌다가 테마가 바뀐 채로 다시 밝아짐 |

### 3-8. 주말 TOP 5 배너 (F7) — `app.js` `loadTop5()`

- 좌표 20개를 `latitude=37.65,37.57,...`처럼 쉼표로 이어서 **요청 한 번**으로 20개 도시 예보를 받습니다.
- 도시마다 토·일 점수의 평균을 내고 정렬해서 상위 5개를 autoplay + loop Swiper로 보여 줍니다. (12주차 자동재생 배너 응용)
- 메인 날씨와 상관없이 따로 돌기 때문에, 실패해도 배너 영역에만 안내가 뜹니다.

## 4. 예상 질문과 답

**Q1. 왜 fetch와 Axios를 둘 다 썼나요?**
A. 둘 다 수업에서 배운 방법이라 용도에 맞게 나눴습니다. 저장소 안의 JSON 파일은 단순해서 fetch로 충분하고(10주차),
외부 API는 파라미터가 많아서 Axios의 `params` 객체로 넘기는 게 읽기 쉽고, 오류 응답(404 등)을 자동으로 catch로 보내 주며, `timeout`도 쉽게 걸 수 있어서 Axios를 썼습니다(11주차).
fetch는 404여도 catch로 가지 않아서 `response.ok`를 직접 확인했습니다.

**Q2. Swiper는 언제 생성하나요?**
A. jQuery로 슬라이드를 모두 넣은 **다음**에 한 번만 생성합니다. 도시가 바뀌면 새로 만들지 않고 `update()`로 바뀐 슬라이드를 알려 줍니다.

**Q3. 이벤트 위임을 왜 썼나요?**
A. 도시 목록, 즐겨찾기 칩, 날씨 카드 안의 버튼은 jQuery로 지웠다가 다시 만드는 요소입니다. 요소에 직접 이벤트를 걸면 다시 만들 때 이벤트가 사라지므로, 변하지 않는 부모에 걸고 선택자로 걸러냅니다(9주차).

**Q4. 필수 jQuery(R2)와 jQuery 확장(S4)은 어떻게 다른가요?**
A. R2는 기능 자체입니다: 입력·클릭을 받아(이벤트) 목록·카드를 만들고 바꾸는(DOM 조작) 코드로 `app.js`와 `ui.js`에 있습니다.
S4는 기능이 아니라 "보여 주는 방식"을 더한 효과로 `effects.js`에만 있습니다. 예를 들어 즐겨찾기 추가 자체는 R2(`toggleFavorite`), 그때 별이 톡 커지고 토스트가 뜨는 건 S4(`popStar`, `toast`)입니다.

**Q5. 차트를 도시마다 새로 만들지 않는 이유는?**
A. 같은 canvas에 `new Chart`를 다시 하면 이전 차트가 남아 오류가 납니다. 인스턴스를 하나만 만들고 데이터만 바꿔 `update()`하는 게 빠르고 안전합니다.

**Q6. 겨울에 점수가 낮게 나오는 건 버그인가요?**
A. 아닙니다. 기준이 "최고기온 15~25°C"라서 겨울엔 기온 감점이 큽니다. 그래서 "계산 기준 보기" 버튼으로 기준을 공개했고, 같은 주 안에서 상대적으로 좋은 날(베스트 데이)을 찾는 데 의미가 있습니다.

**Q7. 로컬에서 index.html을 더블클릭하면 왜 도시 목록이 안 나오나요?**
A. `file://`로 열면 브라우저 보안 정책 때문에 fetch로 로컬 JSON을 읽을 수 없습니다. `python -m http.server 5500`이나 VS Code Live Server로 열어야 합니다. GitHub Pages는 웹 서버라 문제없습니다.
