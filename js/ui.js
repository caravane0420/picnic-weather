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
        .attr('data-id', city.id)
        .attr('tabindex', '0');       // 키보드 Tab으로도 이동할 수 있게

      $('<span>').addClass('city-name').text(city.name).appendTo($item);
      $('<span>').addClass('city-meta').text(city.region + ' · ' + city.type).appendTo($item);
      $('<span>').addClass('city-desc').text(city.desc).appendTo($item);

      if (city.id === selectedId) {
        $item.addClass('selected').attr('aria-current', 'true');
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
    $('#cityList .city-item').removeClass('selected').removeAttr('aria-current');
    const $selected = $('#cityList .city-item').filter(function () {
      return $(this).attr('data-id') === cityId;
    }).addClass('selected').attr('aria-current', 'true');

    UI.scrollListTo($selected);
  },

  /**
   * 선택된 도시가 목록의 보이는 범위 밖에 있으면 그 위치까지 목록만 스크롤
   * (마지막 도시를 불러오거나 즐겨찾기 칩으로 이동했을 때 목록 아래쪽에 숨어 있던 문제 해결)
   * @param {jQuery} $item - 선택된 <li>
   */
  scrollListTo: function ($item) {
    const $list = $('#cityList');
    if ($item.length === 0) {
      return;   // 검색·필터 때문에 목록에 없으면 아무것도 안 함
    }
    // 목록 맨 위에서 이 항목까지의 거리
    const itemTop = $item.offset().top - $list.offset().top;
    const itemBottom = itemTop + $item.outerHeight();
    if (itemTop < 0 || itemBottom > $list.innerHeight()) {
      $list.scrollTop($list.scrollTop() + itemTop - 8);
    }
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
   * @param {boolean} isFavorite - 즐겨찾기한 도시인지
   * @param {{pm10: number, pm25: number}|null} air - 대기질 (실패했으면 null)
   */
  renderCurrent: function (city, data, isFavorite, air) {
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);
    const $card = $('#currentBody').empty();

    // 1) 머리: 도시 이름 + 즐겨찾기 별 + 새로고침 버튼
    const $head = $('<div>').addClass('current-head').appendTo($card);
    $('<h2>').addClass('current-city').text('📍 ' + city.name).appendTo($head);
    $('<button>')
      .attr('type', 'button')
      .addClass('btn-star')
      .appendTo($head);
    UI.updateStar(isFavorite);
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

    // 3) 자세한 정보: 체감, 습도, 바람, 미세먼지, 초미세먼지
    const details = [
      { label: '체감', value: Math.round(current.apparent_temperature) + '°C' },
      { label: '습도', value: current.relative_humidity_2m + '%' },
      { label: '바람', value: current.wind_speed_10m + ' km/h' },
      UI.buildAirDetail('미세먼지', 'pm10', air ? air.pm10 : null),
      UI.buildAirDetail('초미세먼지', 'pm25', air ? air.pm25 : null)
    ];
    const $list = $('<ul>').addClass('current-details').appendTo($card);
    $.each(details, function (index, item) {
      const $li = $('<li>').appendTo($list);
      $('<span>').addClass('detail-label').text(item.label).appendTo($li);
      $('<strong>').addClass('detail-value').text(item.value).appendTo($li);
      if (item.grade) {
        $('<span>').addClass('pm-grade pm-level-' + item.level).text(item.grade).appendTo($li);
      }
    });

    // 4) 오늘의 나들이 지수 자리 (renderTodayScore가 채움)
    $('<div>').addClass('score-box').appendTo($card);

    // 5) 마지막 업데이트 시각
    $('<p>').addClass('updated-at').text('마지막 업데이트: ' + UI.formatNow()).appendTo($card);
  },

  /**
   * 미세먼지 칸에 넣을 정보 만들기 (값이 없으면 "정보 없음")
   * @param {string} label - 화면 이름
   * @param {string} type - 'pm10' 또는 'pm25'
   * @param {number|null} value
   * @returns {{label: string, value: string, grade?: string, level?: number}}
   */
  buildAirDetail: function (label, type, value) {
    if (typeof value !== 'number') {
      return { label: label, value: '정보 없음' };
    }
    const grade = PicnicScore.getPmGrade(type, value);
    return { label: label, value: Math.round(value) + ' ㎍/㎥', grade: grade.label, level: grade.level };
  },

  /**
   * 즐겨찾기 별 버튼 모양 바꾸기 (★ 채워진 별 / ☆ 빈 별)
   * @param {boolean} isFavorite
   */
  updateStar: function (isFavorite) {
    $('#currentCard .btn-star')
      .text(isFavorite ? '★' : '☆')
      .toggleClass('on', isFavorite)
      .attr('aria-pressed', isFavorite ? 'true' : 'false')
      .attr('aria-label', isFavorite ? '즐겨찾기에서 빼기' : '즐겨찾기에 추가');
  },

  /**
   * 상단 즐겨찾기 칩 목록 그리기
   * @param {Array<Object>} cities - 즐겨찾기한 도시 객체 배열
   */
  renderFavorites: function (cities) {
    const $chips = $('#favoriteChips').empty();

    if (cities.length === 0) {
      $('<li>').addClass('chip-empty').text('아직 즐겨찾기한 도시가 없어요 (도시 이름 옆 ☆를 눌러 보세요)').appendTo($chips);
      return;
    }

    $.each(cities, function (index, city) {
      const $chip = $('<li>').addClass('chip').attr('data-id', city.id);
      $('<button>')
        .attr('type', 'button')
        .addClass('chip-name')
        .text(city.name)
        .appendTo($chip);
      $('<button>')
        .attr({ type: 'button', 'aria-label': city.name + ' 즐겨찾기 삭제' })
        .addClass('chip-remove')
        .text('×')
        .appendTo($chip);
      $chips.append($chip);
    });
  },

  /**
   * 오늘의 나들이 지수: 점수 + 등급 문구 + 게이지 막대
   * @param {{score: number, grade: string, label: string}} result - PicnicScore.calc() 결과
   */
  renderTodayScore: function (result) {
    const $box = $('#currentCard .score-box').empty();

    const $head = $('<div>').addClass('score-head').appendTo($box);
    $('<span>').addClass('score-title').text('오늘의 나들이 지수').appendTo($head);
    const $value = $('<span>').addClass('score-value').appendTo($head);
    $('<strong>').addClass('score-number').text(result.score).appendTo($value);
    $value.append('점 ');
    $('<span>').addClass('score-label grade-' + result.grade).text(result.label).appendTo($value);

    // 게이지: 바깥 막대(.gauge) 안의 채워진 막대(.gauge-fill) 너비 = 점수 %
    const $gauge = $('<div>').addClass('gauge').appendTo($box);
    $('<div>')
      .addClass('gauge-fill grade-' + result.grade)
      .css('width', result.score + '%')
      .appendTo($gauge);
  },

  // Swiper 인스턴스 (처음 한 번만 만들고 다시 씀)
  forecastSwiper: null,

  /**
   * 7일 예보 슬라이드 그리기
   * 슬라이드를 jQuery로 모두 넣은 "뒤에" Swiper를 만들어야 슬라이드 개수를 제대로 셈
   * @param {Array<Object>} days - PicnicScore.buildDays() 결과
   * @param {number} bestIndex - 가장 좋은 날의 위치
   */
  renderForecast: function (days, bestIndex) {
    const $wrapper = $('#forecastWrapper').empty();

    $.each(days, function (index, day) {
      const info = getWeatherInfo(day.weatherCode);
      const $slide = $('<div>').addClass('swiper-slide');
      const $card = $('<div>').addClass('day-card').appendTo($slide);

      if (index === bestIndex) {
        $card.addClass('is-best');
        $('<span>').addClass('best-badge').text('👍 베스트').appendTo($card);
      }

      $('<p>').addClass('day-name').text(UI.formatDayLabel(day.date, index)).appendTo($card);
      $('<p>').addClass('day-icon').text(info.icon).appendTo($card);
      $('<p>').addClass('day-desc').text(info.text).appendTo($card);

      const $temp = $('<p>').addClass('day-temp').appendTo($card);
      $('<span>').addClass('temp-max').text(Math.round(day.tempMax) + '°').appendTo($temp);
      $temp.append(' / ');
      $('<span>').addClass('temp-min').text(Math.round(day.tempMin) + '°').appendTo($temp);

      $('<p>').addClass('day-rain').text('☔ 강수확률 ' + day.precipProb + '%').appendTo($card);

      const $score = $('<p>').addClass('day-score grade-' + day.result.grade).appendTo($card);
      $('<strong>').text(day.result.score + '점').appendTo($score);
      $('<span>').text(day.result.label).appendTo($score);

      $wrapper.append($slide);
    });

    if (UI.forecastSwiper === null) {
      // 처음: 슬라이드가 다 들어간 뒤 Swiper 생성 (12주차)
      UI.forecastSwiper = new Swiper('.forecast-swiper', {
        slidesPerView: 1.4,      // 모바일: 한 장 반 정도 보여서 옆으로 넘길 수 있다는 걸 알려 줌
        spaceBetween: 12,
        grabCursor: true,
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        breakpoints: {           // 화면이 넓어질수록 한 번에 보이는 카드 수 늘리기
          480: { slidesPerView: 2.3 },
          768: { slidesPerView: 3 },
          1024: { slidesPerView: 4 }
        }
      });
    } else {
      // 두 번째부터: 새로 만들지 않고 슬라이드가 바뀐 것만 알려 준 뒤 처음으로 이동
      UI.forecastSwiper.update();
      UI.forecastSwiper.slideTo(0, 0);
    }
  },

  // TOP 5 배너용 Swiper (자동재생 + 무한 반복)
  top5Swiper: null,

  /**
   * 이번 주말 추천 도시 TOP 5 배너 그리기
   * @param {Array<Object>} ranking - [{ city, average, weekendDays }, ...] 점수 높은 순 5개
   */
  renderTop5: function (ranking) {
    const $wrapper = $('#top5Wrapper').empty();

    $.each(ranking, function (index, item) {
      const grade = PicnicScore.getGrade(item.average);
      const $slide = $('<div>').addClass('swiper-slide');
      const $card = $('<div>')
        .addClass('top5-item')
        .attr({ 'data-id': item.city.id, tabindex: '0', role: 'button',
                'aria-label': (index + 1) + '위 ' + item.city.name + ' 날씨 보기' })
        .appendTo($slide);

      $('<span>').addClass('top5-rank').text((index + 1) + '위').appendTo($card);
      const $info = $('<div>').addClass('top5-info').appendTo($card);
      $('<strong>').addClass('top5-name').text(item.city.name).appendTo($info);
      $('<span>').addClass('top5-type').text(item.city.region + ' · ' + item.city.type).appendTo($info);

      // 토·일 각각 이모지와 점수 (예: "토 ☀️ 81 · 일 🌤️ 77")
      const dayTexts = item.weekendDays.map(function (day) {
        const parts = day.date.split('-');
        const dayOfWeek = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getDay();
        return (dayOfWeek === 6 ? '토 ' : '일 ') + getWeatherInfo(day.weatherCode).icon + ' ' + day.result.score;
      });
      $('<span>').addClass('top5-days').text(dayTexts.join(' · ')).appendTo($info);

      const $score = $('<div>').addClass('top5-score grade-' + grade.grade).appendTo($card);
      $('<strong>').text(item.average + '점').appendTo($score);
      $('<span>').text(grade.label).appendTo($score);

      $wrapper.append($slide);
    });

    if (UI.top5Swiper === null) {
      // 12주차 자동재생 배너 응용: autoplay + loop
      UI.top5Swiper = new Swiper('.top5-swiper', {
        slidesPerView: 1,
        spaceBetween: 12,
        loop: true,
        autoplay: { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true },
        pagination: { el: '.top5-pagination', clickable: true },
        breakpoints: {
          640: { slidesPerView: 2 }
        }
      });
    }
    $('#top5Status').hide();
  },

  /**
   * TOP 5 영역 안에서만 쓰는 안내 문구 (로딩·실패). 메인 날씨 영역에는 영향 없음
   * @param {string} message
   * @param {boolean} isError
   */
  showTop5Status: function (message, isError) {
    $('#top5Status').text(message).toggleClass('is-error', isError).show();
  },

  /**
   * "이번 주 베스트 데이" 하이라이트 문구
   * @param {Array<Object>} days
   * @param {number} bestIndex
   */
  renderBestDay: function (days, bestIndex) {
    const best = days[bestIndex];
    const dayText = UI.formatDayLabel(best.date, bestIndex);
    let message = '🏆 ' + dayText + '이 가장 좋아요! 지수 ' + best.result.score + '점';
    if (best.result.score < 40) {
      message = message + ' (이번 주는 실내 나들이를 추천해요)';
    }
    $('#bestDay').text(message).attr('class', 'best-day grade-' + best.result.grade);
  },

  /**
   * "2026-12-19" → "토요일(12/19)" / 첫날은 "오늘(12/15)", 둘째 날은 "내일(12/16)"
   * @param {string} dateText - YYYY-MM-DD
   * @param {number} index - 예보에서 몇 번째 날인지
   * @returns {string}
   */
  formatDayLabel: function (dateText, index) {
    const parts = dateText.split('-');                 // ["2026", "12", "19"]
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const dayNames = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    let name = dayNames[date.getDay()];
    if (index === 0) {
      name = '오늘';
    } else if (index === 1) {
      name = '내일';
    }
    return name + '(' + Number(parts[1]) + '/' + Number(parts[2]) + ')';
  },

  /**
   * demo 모드일 때 헤더 아래에 안내 띠 표시 (채점자·시연자가 일부러 만든 상황임을 알 수 있게)
   * @param {string} mode - 'error' 또는 'slow'
   */
  showDemoBanner: function (mode) {
    const messages = {
      error: '🧪 시연 모드(?demo=error): 날씨 요청이 일부러 실패하도록 설정되어 있어요.',
      slow: '🧪 시연 모드(?demo=slow): 로딩 화면을 볼 수 있게 요청을 1.5초 늦추고 있어요.'
    };
    if (!messages[mode]) {
      return;
    }
    $('<div>')
      .addClass('demo-banner')
      .text(messages[mode])
      .insertAfter('.site-header');
  },

  /**
   * 받침에 따라 조사 고르기: withJosa('강릉', '을', '를') → '강릉을', withJosa('서귀포', ...) → '서귀포를'
   * 한글 글자 코드에서 (코드 - 44032) % 28 이 0이면 받침이 없는 글자
   * @param {string} word
   * @param {string} withBatchim - 받침이 있을 때 붙일 조사
   * @param {string} withoutBatchim - 받침이 없을 때 붙일 조사
   * @returns {string}
   */
  withJosa: function (word, withBatchim, withoutBatchim) {
    const lastCode = word.charCodeAt(word.length - 1);
    const isHangul = lastCode >= 44032 && lastCode <= 55203;
    const hasBatchim = isHangul && (lastCode - 44032) % 28 !== 0;
    return word + (hasBatchim ? withBatchim : withoutBatchim);
  },

  /**
   * 지금 시각을 "오후 3:05" 같은 한국어 형식으로
   * @returns {string}
   */
  formatNow: function () {
    return new Date().toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
  }
};
