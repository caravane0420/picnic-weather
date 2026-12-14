/*
 * app.js - 프로그램 시작점
 * $(document).ready()에서 이벤트를 연결하고 전체 흐름을 제어합니다.
 */

// 프로그램 전체에서 함께 쓰는 상태 값
const App = {
  cities: [],          // cities.json에서 불러온 전체 도시
  currentType: 'all',  // 유형 필터 (all / 도심 / 바다 / 산·자연)
  currentCityId: null, // 지금 보고 있는 도시 id
  favorites: [],       // 즐겨찾기한 도시 id 배열 (localStorage에 저장)
  requestId: 0,        // 날씨 요청 번호 (가장 마지막 요청의 응답만 화면에 반영하기 위해)
  weather: null        // 마지막으로 받은 날씨 데이터
};

/**
 * id로 도시 객체 찾기
 * @param {string} cityId
 * @returns {Object|undefined}
 */
function findCity(cityId) {
  return App.cities.find(function (city) {
    return city.id === cityId;
  });
}

/**
 * 검색어 검사: 문제가 있으면 안내 문구를, 괜찮으면 빈 문자열을 돌려줌
 * @param {string} keyword - 앞뒤 공백을 지운 검색어
 * @returns {string}
 */
function validateKeyword(keyword) {
  if (keyword.length > CONFIG.SEARCH_MAX_LENGTH) {
    return '검색어는 ' + CONFIG.SEARCH_MAX_LENGTH + '자까지 입력할 수 있어요.';
  }
  // 한글(자음·모음 포함), 영문, 숫자가 하나도 없으면 특수문자만 입력한 것
  const hasLetter = /[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]/.test(keyword);
  if (keyword.length > 0 && !hasLetter) {
    return '특수문자만으로는 검색할 수 없어요. 도시 이름을 입력해 주세요.';
  }
  return '';
}

/**
 * 검색어 + 유형 필터를 함께 적용해서 목록을 다시 그림
 */
function applyFilter() {
  const keyword = $.trim($('#searchInput').val());

  // 1) 입력 오류 검사
  const errorMessage = validateKeyword(keyword);
  if (errorMessage) {
    UI.showInputError(errorMessage);
    return; // 잘못된 검색어로는 목록을 바꾸지 않음
  }
  UI.clearInputError();

  // 2) 유형 + 검색어(이름 또는 지역에 포함되는지)로 걸러내기
  const lowerKeyword = keyword.toLowerCase();
  const filtered = App.cities.filter(function (city) {
    const typeOk = App.currentType === 'all' || city.type === App.currentType;
    const keywordOk = city.name.toLowerCase().includes(lowerKeyword) ||
                      city.region.toLowerCase().includes(lowerKeyword);
    return typeOk && keywordOk;
  });

  // 3) 결과가 없으면 "결과 없음" 안내, 있으면 목록 그리기
  if (filtered.length === 0) {
    UI.showNoResult(keyword);
  } else {
    UI.renderCityList(filtered, App.currentCityId);
  }
}

/**
 * 도시 선택 → 목록 강조 + 날씨 조회
 * @param {string} cityId
 */
function selectCity(cityId) {
  const city = findCity(cityId);
  if (!city) {
    return;
  }
  App.currentCityId = cityId;
  AppStorage.saveLastCity(cityId);   // 다음에 열면 이 도시부터 보여 주기 위해 저장
  UI.markSelectedCity(cityId);
  loadWeather(city);
}

/**
 * 즐겨찾기 도시 id → 도시 객체 배열로 바꿔 칩 목록 그리기
 */
function refreshFavorites() {
  const favoriteCities = App.favorites
    .map(findCity)
    .filter(function (city) {
      return city !== undefined;   // cities.json에서 없어진 도시는 빼기
    });
  UI.renderFavorites(favoriteCities);
}

/**
 * 즐겨찾기 추가/해제 (이미 있으면 빼고, 없으면 넣음)
 * @param {string} cityId
 */
function toggleFavorite(cityId) {
  const city = findCity(cityId);
  const position = App.favorites.indexOf(cityId);
  let added;
  if (position === -1) {
    App.favorites.push(cityId);
    added = true;
  } else {
    App.favorites.splice(position, 1);
    added = false;
  }
  AppStorage.saveFavorites(App.favorites);
  refreshFavorites();

  // 지금 보고 있는 도시라면 별 모양도 바꿈
  if (cityId === App.currentCityId) {
    UI.updateStar(added);
    Effects.popStar();                 // [S4] 별이 톡 커졌다 돌아오는 효과
  }

  // [상태 안내: 처리 완료] 토스트로 결과 알림 (S4 효과로 등장)
  const name = UI.withJosa(city.name, '을', '를');
  Effects.toast(added ? '⭐ ' + name + ' 즐겨찾기에 추가했어요' : name + ' 즐겨찾기에서 뺐어요');
}

/**
 * 날씨 조회 흐름: 로딩 표시 → Axios 요청 → 성공하면 그리기 / 실패하면 안내 → 로딩 해제
 * @param {Object} city
 */
async function loadWeather(city) {
  // 이번 요청에 번호를 붙임. 도시를 빠르게 여러 번 바꾸면
  // 늦게 도착한 예전 응답이 최신 화면을 덮어쓰지 않도록 번호를 비교함
  App.requestId = App.requestId + 1;
  const myRequestId = App.requestId;

  UI.clearStatus();
  UI.showLoading(city.name);

  try {
    // 날씨와 대기질을 동시에 요청. 대기질은 실패해도 null로 바꿔서 날씨는 계속 보여 줌
    const airPromise = WeatherAPI.getAirQuality(city).catch(function (error) {
      console.warn('대기질 정보를 불러오지 못했어요:', error);
      return null;
    });
    const data = await WeatherAPI.getWeather(city);
    const air = await airPromise;
    if (myRequestId !== App.requestId) {
      return; // 그 사이 다른 도시를 눌렀으면 이 응답은 버림
    }
    App.weather = data;

    // 7일 각각의 나들이 지수 계산 → 가장 좋은 날 찾기
    const days = PicnicScore.buildDays(data.daily, air ? air.pm25 : null);
    const bestIndex = PicnicScore.findBestDayIndex(days);

    UI.renderCurrent(city, data, App.favorites.includes(city.id), air);
    UI.renderTodayScore(days[0].result);
    UI.renderForecast(days, bestIndex);
    UI.renderBestDay(days, bestIndex);
    HourlyChart.setData(data.hourly, data.current.time);

    // [S4] 게이지 애니메이션 + [상태 안내: 처리 완료] 토스트
    Effects.animateGauge(days[0].result.score);
    Effects.toast('✅ ' + city.name + ' 날씨를 업데이트했어요');
  } catch (error) {
    if (myRequestId !== App.requestId) {
      return;
    }
    console.error(error);
    UI.showError(WeatherAPI.getErrorMessage(error));
  } finally {
    // 성공하든 실패하든 로딩 표시는 반드시 해제 (11주차 try/catch/finally)
    if (myRequestId === App.requestId) {
      UI.hideLoading();
    }
  }
}

/**
 * 이번 주말 추천 도시 TOP 5: 모든 도시의 주말 평균 점수를 계산해 상위 5곳 표시
 * 메인 날씨와 별도로 동작하며, 실패해도 이 영역에만 안내를 띄움
 */
async function loadTop5() {
  UI.showTop5Status('도시 ' + App.cities.length + '곳의 주말 날씨를 비교하는 중…', false);
  try {
    const results = await WeatherAPI.getWeeklyForAll(App.cities);

    // 도시마다 주말 평균 점수 계산 (응답 배열은 도시 순서와 같음)
    const ranking = App.cities.map(function (city, index) {
      const days = PicnicScore.buildDays(results[index].daily, null);
      const weekend = PicnicScore.calcWeekend(days);
      return { city: city, average: weekend.average, weekendDays: weekend.weekendDays };
    });

    // 점수 높은 순으로 정렬 후 5개만
    ranking.sort(function (a, b) {
      return b.average - a.average;
    });
    UI.renderTop5(ranking.slice(0, 5));
  } catch (error) {
    console.error(error);
    UI.showTop5Status('추천 도시를 불러오지 못했어요. 위의 날씨 정보는 그대로 이용할 수 있어요.', true);
  }
}

/**
 * 프로그램 시작: 도시 목록을 불러오고 기본 도시의 날씨를 보여 줌
 */
async function startApp() {
  UI.clearStatus();
  try {
    App.cities = await WeatherAPI.loadCities();
  } catch (error) {
    console.error(error);
    UI.showListError('도시 목록을 불러오지 못했어요.');
    UI.showError('도시 목록을 불러오지 못했어요. 다시 시도해 주세요.');
    return;
  }
  // 저장된 즐겨찾기 불러오기
  App.favorites = AppStorage.getFavorites();
  refreshFavorites();

  applyFilter();
  loadTop5();   // 기다리지 않고(await 없이) 따로 진행

  // 마지막으로 본 도시가 있으면 그 도시부터, 없으면 기본 도시(서울 노원구)
  const lastCityId = AppStorage.getLastCity();
  if (lastCityId && findCity(lastCityId)) {
    selectCity(lastCityId);
  } else {
    selectCity(CONFIG.DEFAULT_CITY_ID);
  }
}

/**
 * 이벤트 연결 (모든 이벤트는 jQuery로 처리)
 */
function bindEvents() {
  // 검색창: 글자를 입력할 때마다 실시간 필터링
  $('#searchInput').on('input', function () {
    applyFilter();
  });

  // 유형 필터 버튼: 누른 버튼만 active, 나머지는 해제
  $('#typeFilter').on('click', '.type-btn', function () {
    $(this).addClass('active').attr('aria-pressed', 'true')
      .siblings().removeClass('active').attr('aria-pressed', 'false');
    App.currentType = $(this).data('type');
    applyFilter();
  });

  // 도시 목록: <li>는 나중에 jQuery로 만들어지는 요소이므로
  // 부모(#cityList)에 이벤트를 걸고 '.city-item'으로 위임 (이벤트 위임)
  $('#cityList').on('click', '.city-item', function () {
    selectCity($(this).attr('data-id'));
  });

  // 요청 실패 안내의 "다시 시도" 버튼
  $('#statusBox').on('click', '.btn-retry', function () {
    if (App.cities.length === 0) {
      startApp();                       // 도시 목록부터 실패했으면 처음부터
    } else {
      selectCity(App.currentCityId);   // 날씨만 실패했으면 날씨만 다시
    }
  });

  // 현재 날씨 카드의 새로고침 버튼 (카드 안 내용은 매번 새로 그려지므로 위임)
  $('#currentCard').on('click', '.btn-refresh', function () {
    selectCity(App.currentCityId);
  });

  // 현재 날씨 카드의 ☆ 버튼: 즐겨찾기 추가/해제
  $('#currentCard').on('click', '.btn-star', function () {
    toggleFavorite(App.currentCityId);
  });

  // 즐겨찾기 칩: 이름을 누르면 그 도시로 이동, ×를 누르면 삭제
  $('#favoriteChips').on('click', '.chip-name', function () {
    selectCity($(this).closest('.chip').attr('data-id'));
  });
  $('#favoriteChips').on('click', '.chip-remove', function () {
    toggleFavorite($(this).closest('.chip').attr('data-id'));
  });

  // [S4] "계산 기준 보기" 버튼: 패널 펼치기/접기
  $('#btnCriteria').on('click', function () {
    Effects.toggleCriteria($(this));
  });

  // [S4] 다크 모드 토글 버튼
  $('#btnTheme').on('click', function () {
    Effects.toggleTheme();
  });

  // 차트 탭 버튼: 누른 탭만 active로 바꾸고 차트 데이터 교체
  $('#chartTabs').on('click', '.chart-tab', function () {
    $(this).addClass('active').attr('aria-pressed', 'true')
      .siblings().removeClass('active').attr('aria-pressed', 'false');
    HourlyChart.setMode($(this).data('mode'));
  });

  // 키보드 접근성: 목록에서 Tab으로 도시에 간 뒤 Enter나 스페이스로 선택
  $('#cityList').on('keydown', '.city-item', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();          // 스페이스가 페이지를 스크롤하지 않게
      selectCity($(this).attr('data-id'));
    }
  });

  // TOP 5 배너의 도시를 누르거나 Enter를 누르면 그 도시 날씨로 이동 후 위로 스크롤
  $('#top5Wrapper').on('click keydown', '.top5-item', function (event) {
    if (event.type === 'keydown' && event.key !== 'Enter') {
      return;
    }
    selectCity($(this).attr('data-id'));
    $('html, body').animate({ scrollTop: $('.layout').offset().top - 10 }, 300);
  });

  // "결과 없음" 안의 검색어 지우기 버튼 (이것도 동적 요소라 위임)
  $('#cityList').on('click', '.btn-clear-search', function () {
    $('#searchInput').val('').trigger('focus');
    applyFilter();
  });
}

// ===== 시작 =====
$(document).ready(function () {
  Effects.applyTheme(AppStorage.getTheme());   // 저장된 테마 먼저 적용
  UI.showDemoBanner(WeatherAPI.DEMO_MODE);     // ?demo=... 로 열었으면 안내 띠 표시
  bindEvents();
  startApp();
});
