/*
 * config.js - 설정 값 모음
 * API 주소, 날씨 코드 표, 기본 도시처럼 여러 파일에서 함께 쓰는 값을 한곳에 모아 둡니다.
 * (모듈 문법 대신 객체 하나로 묶어서 전역 변수 충돌을 막습니다.)
 */
const CONFIG = {
  // 저장소 안의 도시 목록 파일 (상대 경로로 써야 GitHub Pages에서도 동작)
  CITIES_URL: './data/cities.json',

  // 처음 열었을 때 보여 줄 도시 (인덕대학교가 있는 서울 노원구)
  DEFAULT_CITY_ID: 'seoul-nowon',

  // 검색어 최대 글자 수 (이보다 길면 "입력 오류" 안내)
  SEARCH_MAX_LENGTH: 20
};
