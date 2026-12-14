/*
 * chart.js - Chart.js 시간별 차트 (선택 항목 S1)
 * 차트 인스턴스를 하나만 만들고, 도시가 바뀌면 데이터만 바꿔서 update() 합니다.
 * (매번 new Chart를 하면 "Canvas is already in use" 오류가 나기 때문)
 */
const HourlyChart = {
  chart: null,       // Chart.js 인스턴스 (처음 한 번만 생성)
  mode: 'temp',      // 지금 보고 있는 탭: 'temp'(기온) 또는 'rain'(강수확률)
  labels: [],        // x축 글자 ("15일 09시" 등)
  temps: [],         // 48시간 기온
  rains: [],         // 48시간 강수확률

  HOURS: 48,         // 앞으로 몇 시간을 보여 줄지

  /**
   * 응답의 hourly 데이터에서 "지금부터 48시간"만 잘라서 저장한 뒤 차트를 그림
   * @param {Object} hourly - Open-Meteo 응답의 hourly (time, temperature_2m, precipitation_probability)
   * @param {string} currentTime - 응답의 current.time ("2026-12-15T15:00" 형태)
   */
  setData: function (hourly, currentTime) {
    // 현재 시각이 들어 있는 칸부터 시작 (예: "2026-12-15T15:00" → "2026-12-15T15")
    const currentHour = currentTime.slice(0, 13);
    let start = hourly.time.findIndex(function (time) {
      return time.slice(0, 13) === currentHour;
    });
    if (start < 0) {
      start = 0;   // 못 찾으면 맨 앞부터
    }
    const end = start + HourlyChart.HOURS;

    HourlyChart.labels = hourly.time.slice(start, end).map(HourlyChart.formatLabel);
    HourlyChart.temps = hourly.temperature_2m.slice(start, end);
    HourlyChart.rains = hourly.precipitation_probability.slice(start, end);

    HourlyChart.draw();
  },

  /**
   * "2026-12-15T09:00" → "15일 9시"
   * @param {string} time
   * @returns {string}
   */
  formatLabel: function (time) {
    const day = Number(time.slice(8, 10));
    const hour = Number(time.slice(11, 13));
    return day + '일 ' + hour + '시';
  },

  /**
   * 현재 탭(mode)에 맞는 데이터 묶음(dataset) 만들기
   * 기온은 선(line), 강수확률은 막대(bar)로 보여 줌
   * @returns {Object} Chart.js dataset
   */
  buildDataset: function () {
    if (HourlyChart.mode === 'rain') {
      return {
        type: 'bar',
        label: '강수확률(%)',
        data: HourlyChart.rains,
        backgroundColor: 'rgba(58, 154, 217, 0.55)',
        borderRadius: 3
      };
    }
    return {
      type: 'line',
      label: '기온(°C)',
      data: HourlyChart.temps,
      borderColor: '#e8734a',
      backgroundColor: 'rgba(232, 115, 74, 0.15)',
      fill: true,
      tension: 0.35,      // 선을 부드럽게
      pointRadius: 0,     // 점 48개는 너무 많아서 숨김 (마우스를 올리면 보임)
      pointHoverRadius: 4
    };
  },

  /**
   * 차트 그리기: 처음이면 생성, 이미 있으면 데이터만 바꾸고 update()
   */
  draw: function () {
    const dataset = HourlyChart.buildDataset();
    const isRain = HourlyChart.mode === 'rain';

    if (HourlyChart.chart === null) {
      // canvas는 jQuery 객체에서 [0]으로 실제 DOM 요소를 꺼내 Chart.js에 넘김
      const canvas = $('#hourlyChart')[0];
      HourlyChart.chart = new Chart(canvas, {
        data: {
          labels: HourlyChart.labels,
          datasets: [dataset]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,   // 부모 div 높이에 맞춤
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: { ticks: { maxTicksLimit: 8, maxRotation: 0 } },
            y: {}
          }
        }
      });
    } else {
      HourlyChart.chart.data.labels = HourlyChart.labels;
      HourlyChart.chart.data.datasets = [dataset];
    }

    // y축: 강수확률은 0~100%로 고정, 기온은 자동
    HourlyChart.chart.options.scales.y.min = isRain ? 0 : undefined;
    HourlyChart.chart.options.scales.y.max = isRain ? 100 : undefined;
    HourlyChart.chart.options.scales.y.title = { display: true, text: isRain ? '%' : '°C' };

    HourlyChart.chart.update();
  },

  /**
   * 다크 모드일 때 축 글자·격자 색을 밝게 바꿈
   * Chart.defaults는 모든 차트의 기본값이라, 바꾼 뒤 update()하면 반영됨
   * @param {boolean} isDark
   */
  setTheme: function (isDark) {
    Chart.defaults.color = isDark ? '#c9d4de' : '#666';
    Chart.defaults.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)';
    if (HourlyChart.chart !== null) {
      HourlyChart.chart.update();
    }
  },

  /**
   * 탭 전환 (기온 ↔ 강수확률)
   * @param {string} mode - 'temp' 또는 'rain'
   */
  setMode: function (mode) {
    HourlyChart.mode = mode;
    if (HourlyChart.labels.length > 0) {
      HourlyChart.draw();
    }
  }
};
