#!/usr/bin/env node

// Точка входа для Puppeteer парсера

const puppeteer = require('puppeteer');
const { Command } = require('commander');
const PuppeteerParser = require('./parser');
const { saveProductData, validateArgs } = require('../shared');
const { saveScreenshot } = require('./utils');
const config = require('../config');

// Настраиваем CLI
const program = new Command();

program
  .name('vprok-puppeteer-parser')
  .description('Парсер товаров vprok.ru с использованием Puppeteer')
  .version('1.0.0')
  .requiredOption('-u, --url <url>', 'URL товара на vprok.ru')
  .requiredOption('-r, --region <region>', 'Название региона (например, "Москва")')
  .option('-s, --screenshot <filename>', 'Имя файла для скриншота (по умолчанию: screenshot_<timestamp>.jpg)')
  .option('-o, --output <filename>', 'Имя файла для данных (по умолчанию: product_<timestamp>.txt)')
  .option('--headless <mode>', 'Режим headless (new, old, false)', 'new')
  .option('--debug', 'Включить режим отладки');

program.parse();

const options = program.opts();

/**
 * Основная функция
 */
async function main() {
  console.log('🎯 Vprok.ru Puppeteer Parser');
  console.log('='.repeat(50));

  try {
    // Валидация аргументов
    if (!options.url || !options.region) {
      throw new Error('Необходимо указать URL товара и регион');
    }

    // Запускаем браузер
    console.log('🚀 Запускаем браузер...');
    const browser = await puppeteer.launch({
      ...config.puppeteer,
      headless: options.headless,
      args: [
        ...config.puppeteer.args,
        ...(options.debug ? ['--remote-debugging-port=9222'] : [])
      ]
    });

    try {
      const page = await browser.newPage();
      
      // Настраиваем страницу
      await page.setUserAgent(config.userAgent);
      await page.setDefaultTimeout(config.timeouts.navigation);

      // Создаем парсер
      const parser = new PuppeteerParser(page);

      // Парсим товар
      const productData = await parser.parseProduct(options.url, options.region);

      // Сохраняем скриншот
      const screenshotPath = await saveScreenshot(page, options.screenshot);

      // Сохраняем данные
      const dataPath = saveProductData({
        ...productData,
        screenshot: screenshotPath
      }, options.output || `product_${Date.now()}.txt`);

      // Выводим результаты
      console.log('\n📊 Результаты парсинга:');
      console.log('='.repeat(50));
      console.log(`📦 Текущая цена: ${productData.currentPrice}`);
      console.log(`💰 Старая цена: ${productData.oldPrice || 'нет'}`);
      console.log(`⭐ Рейтинг: ${productData.rating}`);
      console.log(`💬 Отзывов: ${productData.reviewCount}`);
      console.log(`📍 Регион: ${productData.region}`);
      console.log(`🖼️ Скриншот: ${screenshotPath}`);
      console.log(`📄 Данные: ${dataPath}`);
      console.log('='.repeat(50));
      console.log('✅ Готово!');

    } finally {
      await browser.close();
      console.log('👋 Браузер закрыт');
    }

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (options.debug) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// Запускаем приложение
if (require.main === module) {
  main();
}

module.exports = main;
