#!/bin/bash

# Скрипт для очищення кешу TypeScript та Nx

echo "🧹 Очищення кешу TypeScript та Nx..."

# Очищення TypeScript build info
find . -name "*.tsbuildinfo" -type f -not -path "./node_modules/*" -delete 2>/dev/null
echo "✅ Видалено .tsbuildinfo файли"

# Очищення Nx кешу
rm -rf .nx 2>/dev/null
find . -name ".nx" -type d -exec rm -rf {} + 2>/dev/null
echo "✅ Видалено .nx кеш"

# Очищення dist папок
rm -rf dist 2>/dev/null
echo "✅ Видалено dist папки"

# Очищення node_modules/.cache
find . -type d -name ".cache" -path "*/node_modules/*" -exec rm -rf {} + 2>/dev/null
echo "✅ Видалено node_modules/.cache"

echo ""
echo "✨ Кеш очищено!"
echo ""
echo "📝 Наступні кроки:"
echo "1. Перезавантажте TypeScript сервер у вашому IDE:"
echo "   - VS Code/Cursor: Command+Shift+P → 'TypeScript: Restart TS Server'"
echo "   - Або закрийте та відкрийте IDE"
echo ""
echo "2. Перезапустіть IDE, якщо проблема залишається"
