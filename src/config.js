// Конфигурация приложения

module.exports = {
  // Настройки Puppeteer
  puppeteer: {
    headless: 'new',
    defaultViewport: {
      width: 1920,
      height: 1080
    },
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu',
      '--window-size=1920,1080'
    ]
  },

  // User-Agent для браузера
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',

  // Таймауты
  timeouts: {
    navigation: 60000,
    selector: 10000,
    waitAfterRegionSelect: 3000
  },

  // Селекторы для vprok.ru
  selectors: {
    region: {
      button: [
        'button[data-testid="region-selector"]',
        '.region-selector',
        '[class*="region"] button',
        '[class*="Region"] button'
      ],
      search: [
        'input[placeholder*="регион"]',
        'input[placeholder*="Регион"]',
        'input[placeholder*="город"]',
        'input[placeholder*="Город"]'
      ],
      option: (regionName) => [
        `[class*="region-item"]:has-text("${regionName}")`,
        `[class*="RegionItem"]:has-text("${regionName}")`
      ]
    },
    price: {
      current: [
        '[data-testid="product-price-current"]',
        '[class*="price_current"]',
        '[class*="Price_current"]',
        '.xf-product-price__current'
      ],
      old: [
        '[data-testid="product-price-old"]',
        '[class*="price_old"]',
        '[class*="Price_old"]',
        '.xf-product-price__old'
      ]
    },
    rating: {
      value: [
        '[data-testid="product-rating"]',
        '[class*="rating"]',
        '[class*="Rating"]',
        '.xf-product-rating'
      ],
      reviews: [
        '[data-testid="product-review-count"]',
        '[class*="review-count"]',
        '[class*="reviewCount"]',
        '[class*="отзыв"]'
      ]
    }
  },

  // Пути для сохранения файлов
  paths: {
    screenshots: 'screenshots',
    output: 'output'
  }
};
