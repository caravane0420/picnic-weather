/*
 * ui.js - jQuery로 화면 그리기
 * 도시 목록, 날씨 카드, 상태 안내(로딩·실패·결과 없음·입력 오류)를 그립니다.
 * ※ 사용자 입력이나 외부 데이터는 항상 .text()로 넣습니다. (.html()에 넣으면 XSS 위험)
 */
const UI = {
  /**
   * 도시 목록 그리기
   * @param {Array} cities - 화면에 보여 줄 도시 배열 (이미 필터링된 것)
   * @param {string} selectedId - 지금 선택된 도시 id (강조 표시용)
   */
  renderCityList: function (cities, selectedId) {
    const $list = $('#cityList');
    $list.empty(); // 기존 목록 지우기

    // 도시 하나마다 <li>를 만들어 목록에 붙임
    $.each(cities, function (index, city) {
      const $item = $('<li>')
        .addClass('city-item')
        .attr('data-id', city.id);

      $('<span>').addClass('city-name').text(city.name).appendTo($item);
      $('<span>').addClass('city-meta').text(city.region + ' · ' + city.type).appendTo($item);
      $('<span>').addClass('city-desc').text(city.desc).appendTo($item);

      if (city.id === selectedId) {
        $item.addClass('selected');
      }

      $list.append($item);
    });

    $('#listCount').text('도시 ' + cities.length + '곳');
  },

  /**
   * [상태 안내: 결과 없음] 검색·필터 결과가 0개일 때
   * @param {string} keyword - 사용자가 입력한 검색어
   */
  showNoResult: function (keyword) {
    const $list = $('#cityList');
    $list.empty();

    const $box = $('<li>').addClass('no-result');
    $('<span>').addClass('no-result-icon').text('🔍').appendTo($box);

    // 검색어는 사용자 입력이므로 반드시 .text()로 넣음
    const message = keyword
      ? "'" + keyword + "'에 맞는 도시가 없어요"
      : '이 유형에 맞는 도시가 없어요';
    $('<p>').text(message).appendTo($box);

    $('<button>')
      .attr('type', 'button')
      .addClass('btn-clear-search')
      .text('검색어 지우기')
      .appendTo($box);

    $list.append($box);
    $('#listCount').text('도시 0곳');
  },

  /**
   * [상태 안내: 입력 오류] 입력창을 빨간 테두리로 바꾸고 아래에 안내 문구 표시
   * @param {string} message - 안내 문구
   */
  showInputError: function (message) {
    $('#searchInput').addClass('input-error').attr('aria-invalid', 'true');
    $('#searchHint').text(message).addClass('show');
  },

  /** 입력 오류 표시 지우기 */
  clearInputError: function () {
    $('#searchInput').removeClass('input-error').removeAttr('aria-invalid');
    $('#searchHint').text('').removeClass('show');
  },

  /**
   * 목록에서 선택된 도시만 강조
   * @param {string} cityId
   */
  markSelectedCity: function (cityId) {
    $('#cityList .city-item').removeClass('selected');
    $('#cityList .city-item').filter(function () {
      return $(this).attr('data-id') === cityId;
    }).addClass('selected');
  },

  /**
   * 도시 목록 파일을 못 불러왔을 때 목록 자리에 안내
   * @param {string} message
   */
  showListError: function (message) {
    const $list = $('#cityList').empty();
    $('<li>').addClass('list-placeholder').text(message).appendTo($list);
  },

  /**
   * [상태 안내: 로딩 중] 스피너 + 문구, 카드 영역은 반투명
   * @param {string} cityName
   */
  showLoading: function (cityName) {
    const $box = $('#statusBox').empty().removeClass().addClass('status-box status-loading');
    $('<span>').addClass('spinner').attr('aria-hidden', 'true').appendTo($box);
    $('<span>').text(cityName + ' 날씨를 불러오는 중…').appendTo($box);
    $box.show();
    $('.content').addClass('is-loading').attr('aria-busy', 'true');
  },

  /** 로딩 표시 해제 (실패 안내가 떠 있으면 그건 남겨 둠) */
  hideLoading: function () {
    if ($('#statusBox').hasClass('status-loading')) {
      $('#statusBox').hide().empty();
    }
    $('.content').removeClass('is-loading').removeAttr('aria-busy');
  },

  /**
   * [상태 안내: 요청 실패] 빨간 안내 박스 + 원인 문구 + 다시 시도 버튼
   * @param {string} message - 원인 문구
   */
  showError: function (message) {
    const $box = $('#statusBox').empty().removeClass().addClass('status-box status-error');
    $box.attr('role', 'alert');
    $('<span>').addClass('status-icon').text('⚠️').appendTo($box);
    $('<p>').addClass('status-message').text(message).appendTo($box);
    $('<button>')
      .attr('type', 'button')
      .addClass('btn-retry')
      .text('다시 시도')
      .appendTo($box);
    $box.show();
  },

  /** 상태 안내 박스 숨기기 */
  clearStatus: function () {
    $('#statusBox').hide().empty().removeAttr('role');
  },

  /**
   * 현재 날씨 카드 그리기
   * @param {Object} city - 도시 객체
   * @param {Object} data - Open-Meteo 응답
   */
  renderCurrent: function (city, data) {
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);
    const $card = $('#currentCard').empty();

    // 1) 머리: 도시 이름 + 새로고침 버튼
    const $head = $('<div>').addClass('current-head').appendTo($card);
    $('<h2>').addClass('current-city').text('📍 ' + city.name).appendTo($head);
    $('<button>')
      .attr({ type: 'button', 'aria-label': '날씨 새로고침', title: '새로고침' })
      .addClass('btn-refresh')
      .text('🔄')
      .appendTo($head);

    // 2) 본문: 큰 이모지 + 기온 + 날씨 설명
    const $main = $('<div>').addClass('current-main').appendTo($card);
    $('<span>').addClass('current-icon').text(info.icon).appendTo($main);
    $('<span>').addClass('current-temp').text(Math.round(current.temperature_2m) + '°').appendTo($main);
    $('<span>').addClass('current-desc').text(info.text).appendTo($main);

    // 3) 자세한 정보: 체감, 습도, 바람
    const details = [
      { label: '체감', value: Math.round(current.apparent_temperature) + '°C' },
      { label: '습도', value: current.relative_humidity_2m + '%' },
      { label: '바람', value: current.wind_speed_10m + ' km/h' }
    ];
    const $list = $('<ul>').addClass('current-details').appendTo($card);
    $.each(details, function (index, item) {
      const $li = $('<li>').appendTo($list);
      $('<span>').addClass('detail-label').text(item.label).appendTo($li);
      $('<strong>').addClass('detail-value').text(item.value).appendTo($li);
    });

    // 4) 마지막 업데이트 시각
    $('<p>').addClass('updated-at').text('마지막 업데이트: ' + UI.formatNow()).appendTo($card);
  },

  /**
   * 지금 시각을 "오후 3:05" 같은 한국어 형식으로
   * @returns {string}
   */
  formatNow: function () {
    return new Date().toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
  }
};
