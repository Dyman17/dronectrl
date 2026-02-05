// Централизованная конфигурация приложения
export const config = {
  // URL бэкенда - изменить здесь для деплоя
  BACKEND_URL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000',
  
  // WebSocket URL
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws',
  
  // Настройки API
  API: {
    TIMEOUT: 30000, // 30 секунд
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000, // 1 секунда
  },
  
  // Настройки обновления данных
  REFRESH_INTERVALS: {
    WEBSOCKET: 1000, // 1 секунда
    DATABASE: 30000, // 30 секунд
    SENSORS: 5000, // 5 секунд
  }
};

// Вспомогательные функции для получения URL
export const getBackendUrl = () => config.BACKEND_URL;
export const getWsUrl = () => config.WS_URL;
export const getApiUrl = (endpoint: string) => `${config.BACKEND_URL}${endpoint}`;
