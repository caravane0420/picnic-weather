/*
 * score.js - 나들이 지수 계산
 * 날씨 숫자를 받아 0~100점 점수를 돌려주는 순수 함수만 둡니다(화면은 건드리지 않음).
 * 같은 값을 넣으면 언제나 같은 결과가 나오므로 설명하기도, 확인하기도 쉽습니다.
 *
 * [계산 기준]
 *  - 100점에서 시작
 *  - 기온: 최고기온이 15~25°C면 감점 없음, 벗어난 1°C마다 -3점
 *  - 비:   강수확률(%) × 0.5 만큼 감점
 *  - 바람: 최대풍속이 20km/h를 넘으면 넘은 1km/h마다 -1점
 *  - 날씨: 뇌우(95~99) -20점, 눈(71~77, 85~86) -10점
 *  - 마지막에 0~100 사이로 자름
 */
const PicnicScore = {
  // 기온 기준 (이 범위면 감점 없음)
  TEMP_MIN_OK: 15,
  TEMP_MAX_OK: 25,
  // 바람 기준 (이보다 세면 감점)
  WIND_LIMIT: 20,

  /**
   * 하루의 나들이 지수 계산
   * @param {Object} input
   * @param {number} input.tempMax     - 최고기온(°C)
   * @param {number} input.precipProb  - 강수확률 최대(%)
   * @param {number} input.windMax     - 최대풍속(km/h)
   * @param {number} input.weatherCode - WMO 날씨 코드
   * @returns {{score: number, grade: string, label: string}}
   */
  calc: function (input) {
    let score = 100;

    // 1) 기온: 15~25°C를 벗어난 만큼 1°C마다 3점 감점
    if (input.tempMax < PicnicScore.TEMP_MIN_OK) {
      score = score - (PicnicScore.TEMP_MIN_OK - input.tempMax) * 3;
    } else if (input.tempMax > PicnicScore.TEMP_MAX_OK) {
      score = score - (input.tempMax - PicnicScore.TEMP_MAX_OK) * 3;
    }

    // 2) 비: 강수확률의 절반만큼 감점 (예: 60% → -30점)
    score = score - input.precipProb * 0.5;

    // 3) 바람: 20km/h를 넘은 만큼 감점
    if (input.windMax > PicnicScore.WIND_LIMIT) {
      score = score - (input.windMax - PicnicScore.WIND_LIMIT);
    }

    // 4) 날씨 코드: 뇌우와 눈은 추가 감점
    const code = input.weatherCode;
    if (code >= 95 && code <= 99) {
      score = score - 20;
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      score = score - 10;
    }

    // 5) 0~100 사이로 자르고 정수로 반올림
    score = Math.round(Math.max(0, Math.min(100, score)));

    const gradeInfo = PicnicScore.getGrade(score);
    return { score: score, grade: gradeInfo.grade, label: gradeInfo.label };
  },

  /**
   * 점수 → 등급 (grade는 CSS 클래스 이름, label은 화면 문구)
   * @param {number} score
   * @returns {{grade: string, label: string}}
   */
  getGrade: function (score) {
    if (score >= 80) {
      return { grade: 'best', label: '최고예요 😆' };
    }
    if (score >= 60) {
      return { grade: 'good', label: '좋아요 🙂' };
    }
    if (score >= 40) {
      return { grade: 'soso', label: '그럭저럭 😐' };
    }
    return { grade: 'bad', label: '집이 최고 🏠' };
  },

  /**
   * Open-Meteo의 daily 데이터(항목별 배열)를 "하루 = 객체 하나" 배열로 바꾸고 점수를 붙임
   * @param {Object} daily - 응답의 daily (time, temperature_2m_max, ... 배열들)
   * @returns {Array<Object>} [{ date, tempMax, tempMin, precipProb, windMax, weatherCode, result }, ...]
   */
  buildDays: function (daily) {
    const days = [];
    for (let i = 0; i < daily.time.length; i++) {
      const day = {
        date: daily.time[i],                          // "2026-12-15"
        tempMax: daily.temperature_2m_max[i],
        tempMin: daily.temperature_2m_min[i],
        precipProb: daily.precipitation_probability_max[i] || 0, // 값이 없으면 0%로
        windMax: daily.wind_speed_10m_max[i],
        weatherCode: daily.weather_code[i]
      };
      day.result = PicnicScore.calc(day);
      days.push(day);
    }
    return days;
  },

  /**
   * 점수가 가장 높은 날의 위치(index) 찾기 (점수가 같으면 더 가까운 날)
   * @param {Array<Object>} days - buildDays()의 결과
   * @returns {number}
   */
  findBestDayIndex: function (days) {
    let bestIndex = 0;
    for (let i = 1; i < days.length; i++) {
      if (days[i].result.score > days[bestIndex].result.score) {
        bestIndex = i;
      }
    }
    return bestIndex;
  }
};
