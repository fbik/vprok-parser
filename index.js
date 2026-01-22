#!/usr/bin/env node

// Основная точка входа приложения

const { Command } = require('commander');

const program = new Command();

program
  .name('vprok-parser')
  .description('Парсер товаров vprok.ru')
  .version('1.0.0');

program
  .command('puppeteer')
  .description('Парсинг с использованием Puppeteer (браузерный парсинг)')
  .argument('<url>', 'URL товара на vprok.ru')
  .argument('<region>', 'Название региона (например, "Москва")')
  .option('-s, --screenshot <filename>', 'Имя файла для скриншота')
  .option('-o, --output <filename>', 'Имя файла для данных')
  .option('--headless <mode>', 'Режим headless', 'new')
  .action(async (url, region, options) => {
    // Динамически импортируем модуль для избежания загрузки puppeteer при использовании API парсера
    const puppeteerParser = require('./src/puppeteer/index.js');
    
    // Создаем аргументы для puppeteer парсера
    process.argv = [
      process.argv[0],
      process.argv[1],
      '--url', url,
      '--region', region,
      ...(options.screenshot ? ['--screenshot', options.screenshot] : []),
      ...(options.output ? ['--output', options.output] : []),
      '--headless', options.headless
    ];
    
    await puppeteerParser();
  });

program
  .command('api')
  .description('Парсинг через API (будет реализовано во второй части)')
  .argument('<url>', 'URL товара на vprok.ru')
  .argument('<region>', 'Название региона')
  .action((url, region) => {
    console.log('API парсер будет реализован во второй части задания');
    console.log(`URL: ${url}, Регион: ${region}`);
  });

program.parse();

// Если не указана команда, показываем помощь
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
