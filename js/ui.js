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
   * 현재 날씨 카드에 선택한 도시 이름 표시 (날씨 조회는 다음 단계에서 추가)
   * @param {Object} city
   */
  renderSelectedCity: function (city) {
    const $card = $('#currentCard').empty();
    $('<h2>').addClass('card-title').text('📍 ' + city.name).appendTo($card);
    $('<p>').addClass('card-placeholder').text(city.desc).appendTo($card);
  }
};
