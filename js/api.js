/*
 * api.js - 데이터 가져오기
 * fetch로 저장소 안의 cities.json을, Axios로 Open-Meteo 날씨·대기질 API를 조회합니다.
 */
const WeatherAPI = {
  /*
   * 시연·보고서 캡처용 demo 모드 (주소 뒤에 붙여서 사용)
   *  - ?demo=error : 날씨 API 주소를 일부러 틀리게 해서 "요청 실패" 화면을 보여 줌
   *  - ?demo=slow  : 요청 전에 1.5초 기다려서 "로딩 중" 화면을 캡처할 수 있게 함
   * 아무것도 안 붙이면 null → 평소처럼 동작
   */
  DEMO_MODE: new URLSearchParams(window.location.search).get('demo'),
  DEMO_DELAY: 1500,

  /**
   * 정해진 시간만큼 기다리는 Promise (demo=slow에서 사용)
   * @param {number} ms - 밀리초
   */
  wait: function (ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  },

  /**
   * 도시 목록 불러오기 (fetch 사용 - 10주차)
   * 저장소 안에 있는 JSON 파일이라 별도 라이브러리 없이 fetch로 충분합니다.
   * @returns {Promise<Array>} 도시 객체 배열
   */
  loadCities: async function () {
    const response = await fetch(CONFIG.CITIES_URL);

    // fetch는 404 같은 오류 응답에도 catch로 가지 않으므로 직접 확인해야 함
    if (!response.ok) {
      throw new Error('도시 목록 파일을 불러오지 못했어요 (상태 코드 ' + response.status + ')');
    }

    const cities = await response.json(); // 글자 → 자바스크립트 배열로 변환
    return cities;
  },

  /**
   * 한 도시의 현재 날씨 + 시간별 + 7일 예보 조회 (Axios 사용 - 11주차)
   * Axios는 JSON을 자동으로 객체로 바꿔 주고, 오류 응답(4xx, 5xx)이면 바로 catch로 보내 줍니다.
   * @param {Object} city - cities.json의 도시 객체 (lat, lon 사용)
   * @returns {Promise<Object>} Open-Meteo 응답 데이터
   */
  getWeather: async function (city) {
    let url = CONFIG.WEATHER_URL;
    if (WeatherAPI.DEMO_MODE === 'error') {
      url = url + '-demo-error';             // 없는 주소 → 서버가 404로 응답
    }
    if (WeatherAPI.DEMO_MODE === 'slow') {
      await WeatherAPI.wait(WeatherAPI.DEMO_DELAY);
    }

    const response = await axios.get(url, {
      // 주소 뒤의 ?latitude=...&longitude=... 부분을 객체로 넘기면 Axios가 만들어 줌
      params: {
        latitude: city.lat,
        longitude: city.lon,
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m',
        hourly: 'temperature_2m,precipitation_probability',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',
        timezone: CONFIG.TIMEZONE,
        forecast_days: 7
      },
      timeout: CONFIG.REQUEST_TIMEOUT
    });
    return response.data;
  },

  /**
   * 여러 도시의 7일 예보를 "한 번의 요청"으로 조회 (TOP 5 추천 배너용)
   * Open-Meteo는 latitude=37.65,35.10 처럼 좌표를 쉼표로 이어 보내면
   * 도시 순서대로 결과를 배열로 돌려줌 → 도시 20곳을 요청 20번이 아니라 1번으로 처리
   * @param {Array<Object>} cities
   * @returns {Promise<Array<Object>>} 도시 순서와 같은 순서의 응답 배열
   */
  getWeeklyForAll: async function (cities) {
    const lats = cities.map(function (city) { return city.lat; });
    const lons = cities.map(function (city) { return city.lon; });

    const response = await axios.get(CONFIG.WEATHER_URL, {
      params: {
        latitude: lats.join(','),
        longitude: lons.join(','),
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',
        timezone: CONFIG.TIMEZONE,
        forecast_days: 7
      },
      timeout: CONFIG.REQUEST_TIMEOUT
    });

    // 도시가 1곳이면 배열이 아니라 객체 하나가 오므로 배열로 맞춤
    return Array.isArray(response.data) ? response.data : [response.data];
  },

  /**
   * 현재 미세먼지(PM10)·초미세먼지(PM2.5) 조회 (Axios)
   * 이 요청은 실패해도 날씨는 보여야 하므로, 부르는 쪽(app.js)에서 따로 catch 처리함
   * @param {Object} city
   * @returns {Promise<{pm10: number, pm25: number}>}
   */
  getAirQuality: async function (city) {
    const response = await axios.get(CONFIG.AIR_URL, {
      params: {
        latitude: city.lat,
        longitude: city.lon,
        current: 'pm10,pm2_5',
        timezone: CONFIG.TIMEZONE
      },
      timeout: CONFIG.REQUEST_TIMEOUT
    });
    const current = response.data.current;
    return { pm10: current.pm10, pm25: current.pm2_5 };
  },

  /**
   * 오류 객체를 사용자에게 보여 줄 문장으로 바꾸기
   * @param {Error} error - catch에서 받은 오류
   * @returns {string}
   */
  getErrorMessage: function (error) {
    // 인터넷이 끊긴 경우는 원인이 분명하므로 따로 안내
    if (navigator.onLine === false) {
      return '인터넷 연결을 확인해 주세요.';
    }
    // Axios 시간 초과
    if (error.code === 'ECONNABORTED') {
      return '날씨 서버의 응답이 너무 늦어요. 잠시 후 다시 시도해 주세요.';
    }
    // 서버가 오류 상태 코드로 응답한 경우 (예: 400, 404, 500)
    if (error.response) {
      return '날씨 서버가 요청을 처리하지 못했어요. (상태 코드 ' + error.response.status + ')';
    }
    return '날씨 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
  }
};
