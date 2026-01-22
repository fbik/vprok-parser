// Общие утилиты для парсера

const fs = require('fs');
const path = require('path');

/**
 * Сохраняет данные о товаре в файл
 * @param {Object} productData - Данные о товаре
 * @param {string} filename - Имя файла
 */
function saveProductData(productData, filename = 'product.txt') {
  const content = `
Данные о товаре:
---------------
Текущая цена: ${productData.currentPrice}
${productData.oldPrice ? `Старая цена: ${productData.oldPrice}` : 'Старая цена: нет'}
Рейтинг: ${productData.rating}
Количество отзывов: ${productData.reviewCount}
---------------
Дата парсинга: ${new Date().toLocaleString('ru-RU')}
URL: ${productData.url || 'Не указан'}
`;
  
  try {
    const outputDir = path.join(process.cwd(), 'output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const filePath = path.join(outputDir, filename);
    fs.writeFileSync(filePath, content.trim());
    console.log(`✅ Данные сохранены в ${filePath}`);
    return filePath;
  } catch (error) {
    console.error('❌ Ошибка при сохранении файла:', error);
    throw error;
  }
}

/**
 * Генерирует имя файла для скриншота
 * @returns {string} Имя файла
 */
function generateScreenshotName() {
  const timestamp = new Date().toISOString()
    .replace(/[:.]/g, '-')
    .replace('T', '_')
    .split('.')[0];
  return `screenshot_${timestamp}.jpg`;
}

/**
 * Проверяет аргументы командной строки
 * @param {Array} args - Аргументы
 * @param {number} expectedCount - Ожидаемое количество
 * @throws {Error} Если аргументов недостаточно
 */
function validateArgs(args, expectedCount = 2) {
  if (args.length < expectedCount) {
    throw new Error(`Необходимо указать ${expectedCount} аргумента. Получено: ${args.length}`);
  }
}

/**
 * Извлекает числовое значение из текста
 * @param {string} text - Текст
 * @returns {string} Число в виде строки
 */
function extractNumber(text) {
  if (!text) return '0';
  const match = text.match(/(\d+(?:[.,]\d+)?)/);
  return match ? match[1].replace(',', '.') : '0';
}

/**
 * Создает директорию, если она не существует
 * @param {string} dirPath - Путь к директории
 */
function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

module.exports = {
  saveProductData,
  generateScreenshotName,
  validateArgs,
  extractNumber,
  ensureDirectoryExists
};
