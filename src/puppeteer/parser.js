// Парсер товара с использованием Puppeteer

const { findElementBySelectors, getElementText, selectRegion } = require('./utils');
const { extractNumber } = require('../shared');
const config = require('../config');

/**
 * Основной класс парсера
 */
class PuppeteerParser {
  constructor(page) {
    this.page = page;
  }

  /**
   * Парсит данные о товаре
   * @param {string} productUrl - URL товара
   * @param {string} regionName - Название региона
   * @returns {Promise<Object>} Данные о товаре
   */
  async parseProduct(productUrl, regionName) {
    console.log(`🚀 Начинаем парсинг товара: ${productUrl}`);
    console.log(`📍 Выбранный регион: ${regionName}`);

    // Переходим на страницу товара
    await this.page.goto(productUrl, {
      waitUntil: 'networkidle0',
      timeout: config.timeouts.navigation
    });

    // Ждем загрузки страницы
    await this.page.waitForSelector('body', { timeout: 10000 });

    // Выбираем регион
    await selectRegion(this.page, regionName);

    // Извлекаем данные
    const productData = {
      url: productUrl,
      region: regionName,
      ...await this.extractPrices(),
      ...await this.extractRatingAndReviews()
    };

    console.log('✅ Парсинг завершен успешно');
    return productData;
  }

  /**
   * Извлекает цены товара
   * @returns {Promise<Object>} Объект с ценами
   */
  async extractPrices() {
    const priceData = {
      currentPrice: 'Не найдена',
      oldPrice: null
    };

    try {
      // Ищем текущую цену
      const currentPriceElement = await findElementBySelectors(
        this.page,
        config.selectors.price.current
      );

      if (currentPriceElement) {
        const currentPriceText = await getElementText(currentPriceElement);
        if (currentPriceText) {
          priceData.currentPrice = currentPriceText;
        }
      }

      // Ищем старую цену
      const oldPriceElement = await findElementBySelectors(
        this.page,
        config.selectors.price.old
      );

      if (oldPriceElement) {
        const oldPriceText = await getElementText(oldPriceElement);
        if (oldPriceText) {
          priceData.oldPrice = oldPriceText;
        }
      }

    } catch (error) {
      console.error('⚠️ Ошибка при извлечении цен:', error.message);
    }

    return priceData;
  }

  /**
   * Извлекает рейтинг и количество отзывов
   * @returns {Promise<Object>} Объект с рейтингом и отзывами
   */
  async extractRatingAndReviews() {
    const ratingData = {
      rating: 'Не найден',
      reviewCount: '0'
    };

    try {
      // Ищем рейтинг
      const ratingElement = await findElementBySelectors(
        this.page,
        config.selectors.rating.value
      );

      if (ratingElement) {
        const ratingText = await getElementText(ratingElement);
        const ratingValue = extractNumber(ratingText);
        if (ratingValue !== '0') {
          ratingData.rating = ratingValue;
        }
      }

      // Ищем количество отзывов
      const reviewsElement = await findElementBySelectors(
        this.page,
        config.selectors.rating.reviews
      );

      if (reviewsElement) {
        const reviewsText = await getElementText(reviewsElement);
        const reviewsCount = extractNumber(reviewsText);
        if (reviewsCount !== '0') {
          ratingData.reviewCount = reviewsCount;
        }
      }

    } catch (error) {
      console.error('⚠️ Ошибка при извлечении рейтинга:', error.message);
    }

    return ratingData;
  }
}

module.exports = PuppeteerParser;
