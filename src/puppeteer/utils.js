// Утилиты для Puppeteer парсера

const fs = require('fs');
const path = require('path');
const config = require('../config');
const { ensureDirectoryExists, generateScreenshotName } = require('../shared');

/**
 * Автопрокрутка страницы для загрузки всего контента
 * @param {Page} page - Страница Puppeteer
 */
async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let totalHeight = 0;
      const distance = 500;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;

        if (totalHeight >= scrollHeight - window.innerHeight) {
          clearInterval(timer);
          resolve();
        }
      }, 100);
    });
  });
}

/**
 * Сохраняет скриншот страницы
 * @param {Page} page - Страница Puppeteer
 * @param {string} filename - Имя файла (опционально)
 * @returns {string} Путь к сохраненному файлу
 */
async function saveScreenshot(page, filename = null) {
  try {
    const screenshotDir = path.join(process.cwd(), config.paths.screenshots);
    ensureDirectoryExists(screenshotDir);
    
    const screenshotName = filename || generateScreenshotName();
    const screenshotPath = path.join(screenshotDir, screenshotName);
    
    await autoScroll(page);
    
    await page.screenshot({
      path: screenshotPath,
      fullPage: true,
      quality: 80,
      type: 'jpeg'
    });
    
    console.log(`✅ Скриншот сохранен: ${screenshotPath}`);
    return screenshotPath;
  } catch (error) {
    console.error('❌ Ошибка при создании скриншота:', error);
    throw error;
  }
}

/**
 * Ищет элемент по массиву селекторов
 * @param {Page} page - Страница Puppeteer
 * @param {Array} selectors - Массив селекторов
 * @param {number} timeout - Таймаут в миллисекундах
 * @returns {ElementHandle|null} Найденный элемент или null
 */
async function findElementBySelectors(page, selectors, timeout = config.timeouts.selector) {
  for (const selector of selectors) {
    try {
      const element = await page.waitForSelector(selector, { timeout: 2000 });
      if (element) {
        return element;
      }
    } catch (e) {
      continue;
    }
  }
  return null;
}

/**
 * Извлекает текст из элемента
 * @param {ElementHandle} element - Элемент Puppeteer
 * @returns {Promise<string>} Текст элемента
 */
async function getElementText(element) {
  if (!element) return '';
  return await element.evaluate(el => el.textContent?.trim() || '');
}

/**
 * Выбирает регион на сайте
 * @param {Page} page - Страница Puppeteer
 * @param {string} regionName - Название региона
 * @returns {Promise<boolean>} Успешно ли выбран регион
 */
async function selectRegion(page, regionName) {
  console.log(`📍 Пытаемся выбрать регион: ${regionName}`);
  
  try {
    // Ищем кнопку выбора региона
    const regionButton = await findElementBySelectors(
      page, 
      config.selectors.region.button
    );

    if (!regionButton) {
      console.log('ℹ️ Кнопка выбора региона не найдена, возможно регион уже выбран');
      return false;
    }

    await regionButton.click();
    await page.waitForTimeout(1000);

    // Ищем поле поиска
    const searchInput = await findElementBySelectors(
      page,
      config.selectors.region.search
    );

    if (searchInput) {
      // Очищаем поле и вводим регион
      await searchInput.click();
      await page.keyboard.down('Control');
      await page.keyboard.press('A');
      await page.keyboard.up('Control');
      await page.keyboard.press('Backspace');
      await searchInput.type(regionName, { delay: 100 });
      await page.waitForTimeout(1000);

      // Ищем регион в результатах
      const regionOption = await findElementBySelectors(
        page,
        config.selectors.region.option(regionName)
      );

      if (regionOption) {
        await regionOption.click();
        console.log(`✅ Регион "${regionName}" успешно выбран`);
        await page.waitForTimeout(config.timeouts.waitAfterRegionSelect);
        return true;
      } else {
        console.log(`⚠️ Регион "${regionName}" не найден в списке`);
      }
    }

    return false;
  } catch (error) {
    console.log(`⚠️ Не удалось выбрать регион: ${error.message}`);
    return false;
  }
}

module.exports = {
  autoScroll,
  saveScreenshot,
  findElementBySelectors,
  getElementText,
  selectRegion
};
