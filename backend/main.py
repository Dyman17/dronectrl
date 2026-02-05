from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import asyncio
import json
import logging
from datetime import datetime
from typing import Dict, List, Optional
import uuid

from app.core.config import settings
from app.core.websocket import ConnectionManager
from app.models.database import engine, Base
from app.routers import esp32, sensors, materials, camera, system

# Настройка логирования
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Создание таблиц БД
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Drone Control Backend",
    description="Backend for drone control system",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # В проде заменить на конкретные домены
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket Connection Manager
manager = ConnectionManager()

# Роутеры
app.include_router(esp32.router, prefix="/api/esp32", tags=["ESP32"])
app.include_router(sensors.router, prefix="/api/sensors", tags=["Sensors"])
app.include_router(materials.router, prefix="/api/materials", tags=["Materials"])
app.include_router(camera.router, prefix="/api/camera", tags=["Camera"])
app.include_router(system.router, prefix="/api/system", tags=["System"])

# Глобальное состояние системы
class SystemState:
    def __init__(self):
        self.esp32_connected = False
        self.esp32_last_seen = None
        self.esp32_reason = None
        self.camera_connected = False
        self.sensors_active = False
        self.gps_active = False
        self.last_data_ms = 0
        self.data_alive = False
        
    def update_esp32_status(self, connected: bool, reason: Optional[str] = None):
        self.esp32_connected = connected
        self.esp32_last_seen = datetime.utcnow().isoformat()
        self.esp32_reason = reason
        
    def update_camera_status(self, connected: bool):
        self.camera_connected = connected
        
    def update_data_flow(self, sensors: bool, gps: bool):
        self.sensors_active = sensors
        self.gps_active = gps
        self.last_data_ms = 0  # Сброс при получении новых данных
        self.data_alive = sensors or gps

system_state = SystemState()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Отправляем текущее состояние при подключении
        await websocket.send_text(json.dumps({
            "type": "system_state",
            "data": {
                "backend": "online",
                "esp32": {
                    "connected": system_state.esp32_connected,
                    "last_seen": system_state.esp32_last_seen,
                    "reason": system_state.esp32_reason
                },
                "camera": {
                    "connected": system_state.camera_connected
                },
                "data_flow": {
                    "sensors": system_state.sensors_active,
                    "gps": system_state.gps_active,
                    "last_data_ms": system_state.last_data_ms,
                    "alive": system_state.data_alive
                }
            },
            "timestamp": datetime.utcnow().isoformat()
        }))
        
        while True:
            try:
                # Получаем данные от клиента
                data = await websocket.receive_text()
                message = json.loads(data)
                
                # Обработка команд от фронтенда
                if message.get("type") == "command":
                    await handle_command(message, websocket)
                    
            except WebSocketDisconnect:
                break
            except Exception as e:
                logger.error(f"WebSocket error: {e}")
                break
                
    except WebSocketDisconnect:
        pass
    finally:
        manager.disconnect(websocket)

async def handle_command(message: dict, websocket: WebSocket):
    """Обработка команд от фронтенда"""
    command = message.get("command")
    
    if command == "restart_camera":
        # Логика перезапуска камеры
        system_state.update_camera_status(False)
        await broadcast_system_state()
        # Здесь будет реальная логика перезапуска
        await asyncio.sleep(2)
        system_state.update_camera_status(True)
        await broadcast_system_state()
        
    elif command == "restart_backend":
        # Логика перезапуска бэка
        await websocket.send_text(json.dumps({
            "type": "info",
            "data": {"message": "Backend restart initiated"},
            "timestamp": datetime.utcnow().isoformat()
        }))

async def broadcast_system_state():
    """Трансляция состояния всем подключенным клиентам"""
    message = {
        "type": "system_state",
        "data": {
            "backend": "online",
            "esp32": {
                "connected": system_state.esp32_connected,
                "last_seen": system_state.esp32_last_seen,
                "reason": system_state.esp32_reason
            },
            "camera": {
                "connected": system_state.camera_connected
            },
            "data_flow": {
                "sensors": system_state.sensors_active,
                "gps": system_state.gps_active,
                "last_data_ms": system_state.last_data_ms,
                "alive": system_state.data_alive
            }
        },
        "timestamp": datetime.utcnow().isoformat()
    }
    await manager.broadcast(json.dumps(message))

async def broadcast_sensor_data(sensor_data: dict):
    """Трансляция данных сенсоров"""
    message = {
        "type": "sensor_data",
        "data": sensor_data,
        "timestamp": datetime.utcnow().isoformat()
    }
    await manager.broadcast(json.dumps(message))

@app.get("/")
async def root():
    return {"message": "Drone Control Backend API", "status": "running"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "esp32_connected": system_state.esp32_connected,
        "camera_connected": system_state.camera_connected,
        "data_flow": {
            "sensors": system_state.sensors_active,
            "gps": system_state.gps_active,
            "alive": system_state.data_alive
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
