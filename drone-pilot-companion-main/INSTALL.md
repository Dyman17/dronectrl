# 🚀 Установка зависимостей

## Проблема
В проекте отсутствуют установленные зависимости, что вызывает ошибки TypeScript:
- `Cannot find module 'react'`
- `Cannot find module 'lucide-react'`
- `Cannot find module 'sonner'`
- `Cannot find module 'react-router-dom'`

## Решение

### 1. Установка зависимостей
```bash
npm install
```

### 2. Альтернативно (если npm не работает)
```bash
npm install --force
```

### 3. Очистка кэша (если нужно)
```bash
npm cache clean --force
npm install
```

## Что будет установлено
- **React 18** - основной фреймворк
- **TypeScript** - типизация
- **React Router** - навигация
- **Lucide React** - иконки
- **Sonner** - уведомления
- **Tailwind CSS** - стили
- **shadcn/ui** - UI компоненты

## Проверка установки
После установки проверьте:
```bash
npm run dev
```

Если ошибки исчезли - всё установлено правильно!

## Структура проекта
```
drone-pilot-companion-main/
├── node_modules/          # ← должны появиться после npm install
├── src/
│   ├── pages/
│   │   ├── Artifacts.tsx  # ✅ Новая страница артефактов
│   │   ├── Index.tsx       # ✅ Dashboard
│   │   ├── Settings.tsx    # ✅ Настройки
│   │   └── ...
│   ├── hooks/
│   │   ├── useWebSocket.ts  # ✅ WebSocket хук
│   │   └── useDroneData.ts # ✅ Адаптер данных
│   └── ...
├── package.json
└── README-FINAL.md
```

## Следующие шаги
1. ✅ Установить зависимости
2. ✅ Запустить фронтенд (`npm run dev`)
3. ✅ Проверить работу всех страниц
4. ✅ Создать бэкенд для интеграции

**Фронтенд готов к работе после установки зависимостей!**
