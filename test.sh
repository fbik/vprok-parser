#!/bin/bash

echo "=== Тест парсера vprok.ru ==="
echo ""

echo "1. Локальный тест:"
node src/puppeteer/index.js \
  --url "https://www.vprok.ru/product/morkov-1kg" \
  --region "Москва" \
  --screenshot "local_test.jpg" \
  --output "local_product.txt" \
  --headless "new"

echo ""
echo "2. Docker тест:"
docker-compose run --rm puppeteer-parser \
  --url "https://www.vprok.ru/product/morkov-1kg" \
  --region "Москва" \
  --screenshot "docker_test.jpg" \
  --output "docker_product.txt" \
  --headless "new"

echo ""
echo "=== Проверка результатов ==="
ls -la screenshots/
ls -la output/
