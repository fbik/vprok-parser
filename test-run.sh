#!/bin/bash

echo "Тестируем парсер..."
node src/puppeteer/index.js \
  --url "https://www.vprok.ru/product/morkov-1kg" \
  --region "Москва" \
  --screenshot "test_screenshot.jpg" \
  --output "test_product.txt" \
  --headless "new"
