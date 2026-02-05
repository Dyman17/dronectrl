# Конфигурация URL бэкенда

## Централизованная конфигурация

Все URL бэкенда теперь управляются через один файл - `src/config/index.ts`.

### Как изменить URL для деплоя

Есть два способа изменить URL бэкенда:

#### Способ 1: Переменные окружения (рекомендуется)

1. Скопируйте файл `.env.example` в `.env`:
   ```bash
   cp .env.example .env
   ```

2. Измените значения в `.env`:
   ```env
   REACT_APP_BACKEND_URL=https://your-production-api.com
   REACT_APP_WS_URL=wss://your-production-api.com/ws
   ```

#### Способ 2: Прямое изменение в коде

Откройте файл `src/config/index.ts` и измените значения:
```typescript
export const config = {
  BACKEND_URL: 'https://your-production-api.com',
  WS_URL: 'wss://your-production-api.com/ws',
  // ...
};
```

### Что изменилось

- ✅ Все URL теперь в одном месте (`src/config/index.ts`)
- ✅ Поддержка переменных окружения
- ✅ Автоматическое обновление всех компонентов при изменении конфигурации
- ✅ Убраны захардкоженные URL из всех компонентов

### Файлы которые используют централизованную конфигурацию

- `src/hooks/useWebSocket.ts` - WebSocket соединения
- `src/hooks/useDatabaseData.ts` - API запросы к базе данных
- `src/hooks/useDroneData.ts` - получение данных дрона
- `src/pages/Settings.tsx` - настройки приложения
- `src/components/layout/Sidebar.tsx` - отображение статуса подключения

### Переменные окружения

- `REACT_APP_BACKEND_URL` - URL для HTTP API запросов
- `REACT_APP_WS_URL` - URL для WebSocket соединений

### Примеры для разных окружений

#### Разработка (development)
```env
REACT_APP_BACKEND_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000/ws
```

#### Тестирование (staging)
```env
REACT_APP_BACKEND_URL=https://staging-api.dronecontrol.com
REACT_APP_WS_URL=wss://staging-api.dronecontrol.com/ws
```

#### Продакшен (production)
```env
REACT_APP_BACKEND_URL=https://api.dronecontrol.com
REACT_APP_WS_URL=wss://api.dronecontrol.com/ws
```
