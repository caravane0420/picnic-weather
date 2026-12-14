/*
 * api.js - 데이터 가져오기
 * fetch로 저장소 안의 cities.json을, Axios로 Open-Meteo 날씨·대기질 API를 조회합니다.
 */
const WeatherAPI = {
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
  }
};
