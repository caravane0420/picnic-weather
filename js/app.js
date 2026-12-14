/*
 * app.js - 프로그램 시작점
 * $(document).ready()에서 이벤트를 연결하고 전체 흐름을 제어합니다.
 */

// 프로그램 전체에서 함께 쓰는 상태 값
const App = {
  cities: [],          // cities.json에서 불러온 전체 도시
  currentType: 'all',  // 유형 필터 (all / 도심 / 바다 / 산·자연)
  currentCityId: null  // 지금 보고 있는 도시 id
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
 * 도시 선택 (다음 단계에서 날씨 조회로 이어짐)
 * @param {string} cityId
 */
function selectCity(cityId) {
  const city = findCity(cityId);
  if (!city) {
    return;
  }
  App.currentCityId = cityId;
  UI.markSelectedCity(cityId);
  UI.renderSelectedCity(city);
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

  // "결과 없음" 안의 검색어 지우기 버튼 (이것도 동적 요소라 위임)
  $('#cityList').on('click', '.btn-clear-search', function () {
    $('#searchInput').val('').trigger('focus');
    applyFilter();
  });
}

// ===== 시작 =====
$(document).ready(async function () {
  bindEvents();

  try {
    App.cities = await WeatherAPI.loadCities();
    applyFilter();
    selectCity(CONFIG.DEFAULT_CITY_ID);
  } catch (error) {
    console.error(error);
    UI.showListError('도시 목록을 불러오지 못했어요. 페이지를 새로고침해 주세요.');
  }
});
