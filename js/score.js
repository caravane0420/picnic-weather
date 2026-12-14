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
 *  - 미세먼지(오늘만): 초미세먼지(PM2.5) 등급 보통 -5, 나쁨 -20, 매우나쁨 -35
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
   * @param {number} [input.pm25]      - 초미세먼지(㎍/㎥), 오늘만 있음 (없으면 감점 안 함)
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

    // 5) 초미세먼지: 값이 있을 때(오늘)만 등급에 따라 감점
    if (typeof input.pm25 === 'number') {
      const pmPenalty = [0, 5, 20, 35];   // 좋음, 보통, 나쁨, 매우나쁨
      score = score - pmPenalty[PicnicScore.getPmGrade('pm25', input.pm25).level];
    }

    // 6) 0~100 사이로 자르고 정수로 반올림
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
   * 미세먼지 등급 (한국 환경부 기준)
   *  - PM10 : 0~30 좋음 / 31~80 보통 / 81~150 나쁨 / 151 이상 매우나쁨
   *  - PM2.5: 0~15 좋음 / 16~35 보통 / 36~75 나쁨 / 76 이상 매우나쁨
   * @param {string} type - 'pm10' 또는 'pm25'
   * @param {number} value - 농도(㎍/㎥)
   * @returns {{level: number, label: string}} level 0(좋음)~3(매우나쁨)
   */
  getPmGrade: function (type, value) {
    const limits = type === 'pm10' ? [30, 80, 150] : [15, 35, 75];
    const labels = ['좋음', '보통', '나쁨', '매우나쁨'];
    let level = 3;
    for (let i = 0; i < limits.length; i++) {
      if (value <= limits[i]) {
        level = i;
        break;
      }
    }
    return { level: level, label: labels[level] };
  },

  /**
   * Open-Meteo의 daily 데이터(항목별 배열)를 "하루 = 객체 하나" 배열로 바꾸고 점수를 붙임
   * @param {Object} daily - 응답의 daily (time, temperature_2m_max, ... 배열들)
   * @param {number|null} todayPm25 - 오늘의 초미세먼지 (모르면 null) → 첫날 점수에만 반영
   * @returns {Array<Object>} [{ date, tempMax, tempMin, precipProb, windMax, weatherCode, result }, ...]
   */
  buildDays: function (daily, todayPm25) {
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
      // 미세먼지 예보는 쓰지 않고, 지금 측정값만 오늘(첫날)에 반영
      if (i === 0 && typeof todayPm25 === 'number') {
        day.pm25 = todayPm25;
      }
      day.result = PicnicScore.calc(day);
      days.push(day);
    }
    return days;
  },

  /**
   * 이번 주 주말(토·일) 평균 점수 계산 (TOP 5 추천용)
   * @param {Array<Object>} days - buildDays() 결과 (7일)
   * @returns {{average: number, weekendDays: Array<Object>}}
   */
  calcWeekend: function (days) {
    const weekendDays = days.filter(function (day) {
      const parts = day.date.split('-');
      const dayOfWeek = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getDay();
      return dayOfWeek === 0 || dayOfWeek === 6;   // 0 = 일요일, 6 = 토요일
    });

    if (weekendDays.length === 0) {
      return { average: 0, weekendDays: [] };
    }

    let total = 0;
    weekendDays.forEach(function (day) {
      total = total + day.result.score;
    });
    return { average: Math.round(total / weekendDays.length), weekendDays: weekendDays };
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
