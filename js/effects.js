/*
 * effects.js - jQuery 시각효과 (선택 항목 S4: jQuery 확장)
 * 필수 기능(F1~F3: 검색·필터, 날씨 조회, 즐겨찾기)과 분리된 "추가 상호작용"만 모아 둔 파일입니다.
 * 이 파일을 통째로 빼도 핵심 기능은 그대로 동작하고, 화면 움직임만 사라집니다.
 * 사용한 jQuery 효과: fadeIn / delay / fadeOut / stop / animate / slideToggle (메서드 체이닝)
 */
const Effects = {
  /**
   * [효과 1] 토스트 알림: 오른쪽 아래에 잠깐 나타났다 사라지는 안내
   * finish(): 이전 토스트가 아직 남아 있으면 대기열(delay 포함)을 모두 끝내 버림
   * → 새 문구로 fadeIn → 2초 기다림(delay) → fadeOut  (한 줄 체이닝)
   * ※ 처음엔 stop(true, true)를 썼는데, 이전 토스트의 delay(2000) 타이머가 남아서
   *   새 토스트가 2초를 다 채우지 못하고 일찍 사라졌음 → finish()로 수정 (docs/dev-log.md 6번)
   * @param {string} message
   */
  toast: function (message) {
    $('#toast')
      .finish()
      .text(message)
      .fadeIn(200)
      .delay(2000)
      .fadeOut(400);
  },

  /**
   * [효과 2] 나들이 지수 게이지: 막대가 0에서 점수까지 차오르고, 숫자도 0부터 올라감
   * @param {number} score - 0~100
   */
  animateGauge: function (score) {
    const $fill = $('#currentCard .gauge-fill');
    const $number = $('#currentCard .score-number');

    // 막대: 너비를 0으로 돌린 뒤 0.8초 동안 score%까지 늘림
    $fill.stop(true).css('width', '0%').animate({ width: score + '%' }, 800);

    // 숫자: 화면에 없는 가짜 객체 { value: 0 }을 animate하면서
    // 매 순간(step)마다 바뀌는 값을 숫자 칸에 써 넣음 → 카운트업 효과
    $({ value: 0 }).animate({ value: score }, {
      duration: 800,
      step: function (now) {
        $number.text(Math.round(now));
      },
      complete: function () {
        $number.text(score);   // 마지막에 정확한 점수로 맞춤
      }
    });
  },

  /**
   * [효과 3] "계산 기준 보기" 패널을 위아래로 펼치고 접기 + 버튼 문구 변경
   * @param {jQuery} $button - 누른 버튼
   */
  toggleCriteria: function ($button) {
    $('#criteriaPanel').stop(true, true).slideToggle(300, function () {
      // 애니메이션이 끝난 뒤 패널이 보이는지에 따라 버튼 문구를 바꿈
      const isOpen = $(this).is(':visible');
      $button
        .text(isOpen ? '계산 기준 닫기 ▲' : '계산 기준 보기 ▼')
        .attr('aria-expanded', isOpen ? 'true' : 'false');
    });
  },

  /**
   * [효과 4] 즐겨찾기 별: 눌렀을 때 살짝 커졌다가 원래 크기로 돌아옴 (animate 체이닝)
   */
  popStar: function () {
    $('#currentCard .btn-star')
      .stop(true, true)
      .animate({ fontSize: '36px' }, 120)
      .animate({ fontSize: '26px' }, 180);
  },

  /**
   * [효과 5] 다크 모드 적용 (애니메이션 없이 바로) - 페이지를 처음 열 때 사용
   * @param {string} theme - 'light' 또는 'dark'
   */
  applyTheme: function (theme) {
    const isDark = theme === 'dark';
    $('body').toggleClass('dark', isDark);
    $('#btnTheme')
      .text(isDark ? '☀️ 라이트 모드' : '🌙 다크 모드')
      .attr('aria-pressed', isDark ? 'true' : 'false');
    HourlyChart.setTheme(isDark);
  },

  /**
   * [효과 5] 다크 모드 전환: 화면을 살짝 어둡게(fadeTo) → 테마 바꾸기 → 다시 밝게
   * 설정은 localStorage에 저장해서 다음에 열어도 유지
   */
  toggleTheme: function () {
    const nextTheme = $('body').hasClass('dark') ? 'light' : 'dark';
    $('.layout, .favorite-bar')
      .stop(true, true)
      .fadeTo(150, 0.2, function () {
        Effects.applyTheme(nextTheme);
      })
      .fadeTo(250, 1);
    AppStorage.saveTheme(nextTheme);
  }
};
