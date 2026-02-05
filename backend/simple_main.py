from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
import asyncio
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any

app = FastAPI(title="Drone Control Backend")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Модели данных для приема с ESP32
class ESP32Data(BaseModel):
    timestamp: str
    magnetometer: Dict[str, float]  # x, y, z в мТл
    temperature: float  # температура воды в °C
    distance: float  # дистанция в см
    tds: int  # TDS показания
    turbidity: int  # мутность показания
    piezo: int  # пьезо показания
    gps: Dict[str, Any]  # lat, lng, altitude, speed

class ESP32Status(BaseModel):
    connected: bool
    last_seen: str
    battery_level: float = 100.0

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        """Отправляет сообщение конкретному WebSocket клиенту"""
        try:
            await websocket.send_text(message)
            print(f"Сообщение отправлено клиенту {websocket.client.host}")
        except Exception as e:
            print(f"Ошибка отправки WebSocket: {e}")
            # Если соединение мертво, удаляем его
            if websocket in self.active_connections:
                self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        print(f"Рассылка сообщения {len(self.active_connections)} клиентам...")
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
                print(f"Сообщение отправлено клиенту {connection.client.host}")
            except Exception as e:
                print(f"Ошибка отправки клиенту {connection.client.host}: {e}")
                # Remove dead connections
                self.active_connections.remove(connection)

manager = ConnectionManager()

# Хранилище для данных с ESP32
esp32_data = {
    "latest": None,
    "status": {
        "connected": False,
        "last_seen": None,
        "battery_level": 100.0
    },
    "last_sent_timestamp": None  # Добавляем отслеживание последней отправки
}

# Хранилище для усредненных данных
averaged_data_storage = []

def calculate_averaged_data():
    """Генерирует усредненные данные в пределах нормы"""
    import math
    now = datetime.now()
    
    # Только фейковые данные: давление, акселерометр, спектрометр
    base_pressure = 1013.0
    
    return {
        "id": f"avg_{now.timestamp()}",
        "timestamp": now.isoformat(),
        "pressure": base_pressure + math.sin(now.timestamp() * 0.00005) * 5 + random.uniform(-1, 1),
        "signal_strength": 75 + math.cos(now.timestamp() * 0.00012) * 15 + random.uniform(-5, 5),
        "accelerometer": {
            "x": math.sin(now.timestamp() * 0.00015) * 1.5 + random.uniform(-0.3, 0.3),
            "y": math.cos(now.timestamp() * 0.00015) * 1.5 + random.uniform(-0.3, 0.3),
            "z": 9.8 + math.sin(now.timestamp() * 0.0001) * 0.3 + random.uniform(-0.1, 0.1)
        },
        "avg_spectrum_intensity": 50 + math.sin(now.timestamp() * 0.00008) * 15 + random.uniform(-5, 5)
    }

# Фоновая задача для сбора усредненных данных каждые 5 минут
async def collect_averaged_data():
    """Фоновая задача для сбора усредненных данных"""
    while True:
        try:
            avg_data = calculate_averaged_data()
            averaged_data_storage.append(avg_data)
            
            # Храним только последние 288 записей (24 часа * 12 записей в час)
            if len(averaged_data_storage) > 288:
                averaged_data_storage.pop(0)
                
            print(f"Collected averaged data at {avg_data['timestamp']}")
        except Exception as e:
            print(f"Error collecting averaged data: {e}")
        
        await asyncio.sleep(5 * 60)  # Каждые 5 минут

# Эндпоинты для приема данных с ESP32
@app.post("/api/esp32/data")
async def receive_esp32_data(data: ESP32Data):
    """Принимает данные с ESP32 и передает их в WebSocket"""
    try:
        print(f"Получены данные с ESP32: {data}")
        
        # Обновляем последние данные
        esp32_data["latest"] = data.dict()
        esp32_data["status"]["connected"] = True
        esp32_data["status"]["last_seen"] = datetime.now().isoformat()
        esp32_data["last_sent_timestamp"] = data.timestamp  # Обновляем время отправки
        
        print(f"Данные успешно сохранены")
        
        # Отправляем данные только если ESP32 подключен
        if esp32_data["status"]["connected"]:
            # Формируем данные для WebSocket в формате фронтенда
            websocket_data = {
                "type": "sensor_data",
                "data": {
                    "timestamp": data.timestamp,
                    "temperature": data.temperature,  # Только реальные данные с ESP32
                    "spectrometer": {
                        "wavelengths": [],  # Пустые данные - нет реального спектрометра
                        "intensities": []
                    },
                    "accelerometer": {
                        "x": data.magnetometer.get("x", 0),
                        "y": data.magnetometer.get("y", 0),
                        "z": data.magnetometer.get("z", 0)
                    },
                    "pressure": 0,  # Пустые данные - нет реального датчика давления
                    "tds": data.tds,  # Только реальные данные с ESP32
                    "turbidity": data.turbidity,  # Только реальные данные с ESP32
                    "piezo": data.piezo,  # Только реальные данные с ESP32
                    "distance": data.distance,  # Только реальные данные с ESP32
                    "gps": {
                        "latitude": data.gps.get("lat", 0.0),
                        "longitude": data.gps.get("lng", 0.0),
                        "altitude": data.gps.get("altitude", 0.0),
                        "speed": data.gps.get("speed", 0.0)
                    }
                }
            }
            
            print(f"WebSocket данные для отправки: {json.dumps(websocket_data, indent=2)}")
            
            # Отправляем данные всем подключенным клиентам
            await manager.broadcast(json.dumps(websocket_data))
            
            print(f"Данные отправлены в WebSocket")
        else:
            print("ESP32 не подключен - данные не отправляются")
        return {"status": "success", "message": "Data received and broadcasted"}
    
    except Exception as e:
        print(f"Ошибка при обработке данных: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing data: {str(e)}")

@app.post("/api/esp32/status")
async def update_esp32_status(status: ESP32Status):
    """Обновляет статус ESP32"""
    try:
        esp32_data["status"].update(status.dict())
        return {"status": "success", "message": "Status updated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating status: {str(e)}")

@app.get("/api/esp32/status")
async def get_esp32_status():
    """Возвращает текущий статус ESP32"""
    return esp32_data["status"]

@app.get("/api/esp32/latest")
async def get_latest_esp32_data():
    """Возвращает последние данные с ESP32"""
    if esp32_data["latest"]:
        return esp32_data["latest"]
    else:
        raise HTTPException(status_code=404, detail="No data available")

# WebSocket endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    print(f"WebSocket клиент подключен: {websocket.client.host}")
    try:
        while True:
            # Проверяем таймаут ESP32 (если не было данных более 10 секунд)
            if esp32_data["status"]["last_seen"]:
                last_seen = datetime.fromisoformat(esp32_data["status"]["last_seen"])
                if (datetime.now() - last_seen).seconds > 10:
                    esp32_data["status"]["connected"] = False
                    print("ESP32 таймаут - помечаем как отключенный")
            
            # Отправляем только системный статус, данные с ESP32 приходят через эндпоинт
            system_state = {
                "type": "system_state",
                "data": {
                    "backend": "online",
                    "esp32": esp32_data["status"],
                    "camera": {"connected": False},  # Убираем фейковые данные
                    "data_flow": {
                        "sensors": esp32_data["status"]["connected"],  # Только если ESP32 подключен
                        "gps": esp32_data["status"]["connected"],
                        "last_data_ms": 1000 if esp32_data["status"]["connected"] else 0,
                        "alive": esp32_data["status"]["connected"]
                    }
                }
            }
            
            await manager.send_personal_message(json.dumps(system_state), websocket)
            await asyncio.sleep(1)  # Send data every second
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# System status endpoint
@app.get("/api/system/status")
async def system_status():
    return {
        "backend": "online",
        "esp32": {"connected": True},
        "camera": {"connected": True},
        "data_flow": {"alive": True}
    }

# Database endpoint for averaged data
@app.get("/api/database/averaged")
async def get_averaged_data(limit: int = 288):
    """Получение усредненных данных с опциональным лимитом"""
    return {
        "data": averaged_data_storage[-limit:] if limit > 0 else averaged_data_storage,
        "total_records": len(averaged_data_storage),
        "collection_interval": "5_minutes"
    }

# Database endpoint for filtered data by time range
@app.get("/api/database/averaged/filter")
async def get_filtered_averaged_data(hours: int = 24):
    """Получение усредненных данных за последние N часов"""
    from datetime import timedelta
    
    cutoff_time = datetime.now() - timedelta(hours=hours)
    filtered_data = [
        record for record in averaged_data_storage 
        if datetime.fromisoformat(record["timestamp"]) >= cutoff_time
    ]
    
    return {
        "data": filtered_data,
        "total_records": len(filtered_data),
        "time_range_hours": hours,
        "collection_interval": "5_minutes"
    }

if __name__ == "__main__":
    import uvicorn
    
    # Запускаем фоновую задачу для сбора усредненных данных
    async def startup():
        # Создаем начальные данные для демонстрации
        for i in range(48):  # 4 часа начальных данных (каждые 5 минут)
            import time
            past_time = datetime.now() - timedelta(minutes=(48-i)*5)
            import math
            
            # Только фейковые данные: давление, акселерометр, спектрометр
            base_pressure = 1013.0
            
            avg_data = {
                "id": f"avg_init_{i}",
                "timestamp": past_time.isoformat(),
                "pressure": base_pressure + math.sin(past_time.timestamp() * 0.00005) * 5 + random.uniform(-1, 1),
                "signal_strength": 75 + math.cos(past_time.timestamp() * 0.00012) * 15 + random.uniform(-5, 5),
                "accelerometer": {
                    "x": math.sin(past_time.timestamp() * 0.00015) * 1.5 + random.uniform(-0.3, 0.3),
                    "y": math.cos(past_time.timestamp() * 0.00015) * 1.5 + random.uniform(-0.3, 0.3),
                    "z": 9.8 + math.sin(past_time.timestamp() * 0.0001) * 0.3 + random.uniform(-0.1, 0.1)
                },
                "avg_spectrum_intensity": 50 + math.sin(past_time.timestamp() * 0.00008) * 15 + random.uniform(-5, 5)
            }
            averaged_data_storage.append(avg_data)
        
        # Запускаем фоновую задачу
        asyncio.create_task(collect_averaged_data())
        print("Started background data collection task")
    
    # Запускаем с фоновой задачей
    config = uvicorn.Config(app, host="0.0.0.0", port=8000)
    server = uvicorn.Server(config)
    
    async def main():
        await startup()
        await server.serve()
    
    asyncio.run(main())
