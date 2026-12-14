/*
 * storage.js - localStorage 읽기/쓰기
 * 즐겨찾기 도시, 마지막으로 본 도시, 화면 테마를 브라우저에 저장합니다.
 * localStorage는 글자(문자열)만 저장할 수 있어서 배열은 JSON.stringify / JSON.parse로 바꿔 씁니다.
 * (브라우저에 이미 Storage라는 이름이 있어서 AppStorage라는 이름을 씀)
 */
const AppStorage = {
  // 저장할 때 쓰는 이름(키). 다른 사이트 값과 섞이지 않게 앞에 picnic.을 붙임
  KEYS: {
    FAVORITES: 'picnic.favorites',
    LAST_CITY: 'picnic.lastCity',
    THEME: 'picnic.theme'
  },

  /**
   * 값 읽기 (저장된 값이 없거나 깨져 있으면 기본값)
   * @param {string} key
   * @param {*} defaultValue
   */
  read: function (key, defaultValue) {
    try {
      const text = localStorage.getItem(key);
      if (text === null) {
        return defaultValue;
      }
      return JSON.parse(text);
    } catch (error) {
      // 시크릿 모드에서 막혀 있거나 값이 깨진 경우
      console.warn('저장된 값을 읽지 못했어요:', key, error);
      return defaultValue;
    }
  },

  /**
   * 값 저장
   * @param {string} key
   * @param {*} value
   */
  write: function (key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('값을 저장하지 못했어요:', key, error);
    }
  },

  /** 즐겨찾기 도시 id 배열 */
  getFavorites: function () {
    const list = AppStorage.read(AppStorage.KEYS.FAVORITES, []);
    return Array.isArray(list) ? list : [];
  },

  /** @param {Array<string>} ids */
  saveFavorites: function (ids) {
    AppStorage.write(AppStorage.KEYS.FAVORITES, ids);
  },

  /** 마지막으로 본 도시 id (없으면 null) */
  getLastCity: function () {
    return AppStorage.read(AppStorage.KEYS.LAST_CITY, null);
  },

  /** @param {string} cityId */
  saveLastCity: function (cityId) {
    AppStorage.write(AppStorage.KEYS.LAST_CITY, cityId);
  },

  /** 화면 테마: 'light' 또는 'dark' */
  getTheme: function () {
    return AppStorage.read(AppStorage.KEYS.THEME, 'light');
  },

  /** @param {string} theme */
  saveTheme: function (theme) {
    AppStorage.write(AppStorage.KEYS.THEME, theme);
  }
};
