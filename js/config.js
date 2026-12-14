/*
 * config.js - 설정 값 모음
 * API 주소, 날씨 코드 표, 기본 도시처럼 여러 파일에서 함께 쓰는 값을 한곳에 모아 둡니다.
 * (모듈 문법 대신 객체 하나로 묶어서 전역 변수 충돌을 막습니다.)
 */
const CONFIG = {
  // 저장소 안의 도시 목록 파일 (상대 경로로 써야 GitHub Pages에서도 동작)
  CITIES_URL: './data/cities.json',

  // Open-Meteo 날씨 예보 API (API 키가 필요 없는 공개 API)
  WEATHER_URL: 'https://api.open-meteo.com/v1/forecast',

  // Open-Meteo 대기질 API (미세먼지 PM10, 초미세먼지 PM2.5)
  AIR_URL: 'https://air-quality-api.open-meteo.com/v1/air-quality',

  // 날짜가 하루 밀리지 않도록 한국 시간대로 요청
  TIMEZONE: 'Asia/Seoul',

  // API가 이 시간(밀리초) 안에 응답하지 않으면 실패로 처리
  REQUEST_TIMEOUT: 10000,

  // 처음 열었을 때 보여 줄 도시 (인덕대학교가 있는 서울 노원구)
  DEFAULT_CITY_ID: 'seoul-nowon',

  // 검색어 최대 글자 수 (이보다 길면 "입력 오류" 안내)
  SEARCH_MAX_LENGTH: 20
};

/*
 * WMO 날씨 코드 → 한국어 설명과 이모지
 * Open-Meteo는 날씨를 숫자 코드(weather_code)로 알려 주므로 사람이 읽을 수 있게 바꿔 줍니다.
 */
const WEATHER_CODES = {
  0: { text: '맑음', icon: '☀️' },
  1: { text: '대체로 맑음', icon: '🌤️' },
  2: { text: '구름 조금', icon: '🌤️' },
  3: { text: '흐림', icon: '☁️' },
  45: { text: '안개', icon: '🌫️' },
  48: { text: '안개', icon: '🌫️' },
  51: { text: '이슬비', icon: '🌦️' },
  53: { text: '이슬비', icon: '🌦️' },
  55: { text: '이슬비', icon: '🌦️' },
  56: { text: '이슬비', icon: '🌦️' },
  57: { text: '이슬비', icon: '🌦️' },
  61: { text: '비', icon: '🌧️' },
  63: { text: '비', icon: '🌧️' },
  65: { text: '비', icon: '🌧️' },
  66: { text: '비', icon: '🌧️' },
  67: { text: '비', icon: '🌧️' },
  71: { text: '눈', icon: '🌨️' },
  73: { text: '눈', icon: '🌨️' },
  75: { text: '눈', icon: '🌨️' },
  77: { text: '눈', icon: '🌨️' },
  80: { text: '소나기', icon: '🌦️' },
  81: { text: '소나기', icon: '🌦️' },
  82: { text: '소나기', icon: '🌦️' },
  85: { text: '소낙눈', icon: '🌨️' },
  86: { text: '소낙눈', icon: '🌨️' },
  95: { text: '뇌우', icon: '⛈️' },
  96: { text: '뇌우', icon: '⛈️' },
  99: { text: '뇌우', icon: '⛈️' }
};

/**
 * 날씨 코드로 설명·이모지 찾기 (표에 없는 코드면 "알 수 없음")
 * @param {number} code - WMO 날씨 코드
 * @returns {{text: string, icon: string}}
 */
function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { text: '알 수 없음', icon: '❔' };
}
