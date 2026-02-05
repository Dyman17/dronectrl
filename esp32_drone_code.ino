#include <Wire.h>
#include <Tlv493d.h>           // Библиотека для TLV493D
#include <OneWire.h>
#include <DallasTemperature.h>
#include <TinyGPS++.h>
#include <HardwareSerial.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi настройки
const char* ssid = "Dyman";
const char* password = "Dastan2020+";

// Настройки бэкенда
const char* backend_host = "172.20.10.3"; // IP компьютера в сети Dyman
const int backend_port = 8000;
const String backend_url = "http://" + String(backend_host) + ":" + String(backend_port) + "/api/esp32/data";

// Константы пинов
const int ONE_WIRE_BUS = 4;
const int TRIG_PIN = 5;
const int ECHO_PIN = 18;
const int TDS_PIN = 34;
const int TURB_PIN = 35;
const int PIEZO_PIN = 32;
const int RXD2 = 16; 
const int TXD2 = 17;

// Объекты
Tlv493d TlvLayer = Tlv493d();
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);
TinyGPSPlus gps;
HardwareSerial neogps(2);

// Переменные для времени
unsigned long lastSendTime = 0;
const long sendInterval = 1000; // Отправка данных каждую секунду

void setup() {
  Serial.begin(115200);
  neogps.begin(9600, SERIAL_8N1, RXD2, TXD2);
  
  // Инициализация WiFi
  WiFi.begin(ssid, password);
  Serial.print("Подключение к WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("WiFi подключен. IP адрес: ");
  Serial.println(WiFi.localIP());
  
  Wire.begin(21, 22);
  TlvLayer.begin(); // Инициализация магнитометра
  sensors.begin();
  
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  
  Serial.println("Система готова. Начинаю опрос...");
}

void loop() {
  // Опрос GPS
  while (neogps.available() > 0) {
    gps.encode(neogps.read());
  }

  // Обновляем данные магнитометра перед чтением
  TlvLayer.updateData();

  // Температура
  sensors.requestTemperatures();
  float tempC = sensors.getTempCByIndex(0);

  // Ультразвук
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH);
  float distance = duration * 0.034 / 2;

  // ВЫВОД В МОНИТОР ПОРТА
  Serial.println("--- ДАННЫЕ ДАТЧИКОВ ---");

  // Исправленный вывод магнитометра
  Serial.print("Магнитометр (мТл): ");
  Serial.print("X: "); Serial.print(TlvLayer.getX());
  Serial.print(" | Y: "); Serial.print(TlvLayer.getY());
  Serial.print(" | Z: "); Serial.println(TlvLayer.getZ());

  Serial.print("Температура воды: "); Serial.print(tempC); Serial.println(" C");
  Serial.print("Дистанция: "); Serial.print(distance); Serial.println(" см");
  
  Serial.print("TDS: "); Serial.print(analogRead(TDS_PIN));
  Serial.print(" | Мутность: "); Serial.print(analogRead(TURB_PIN));
  Serial.print(" | Пьезо: "); Serial.println(analogRead(PIEZO_PIN));

  if (gps.location.isValid()) {
    Serial.print("GPS: "); Serial.print(gps.location.lat(), 6); 
    Serial.print(", "); Serial.println(gps.location.lng(), 6);
  } else {
    Serial.println("GPS: Ожидание спутников...");
  }

  Serial.println("-----------------------");

  // Отправка данных на бэкенд
  unsigned long currentTime = millis();
  if (currentTime - lastSendTime >= sendInterval) {
    sendToBackend(tempC, distance);
    lastSendTime = currentTime;
  }

  delay(1000); 
}

void sendToBackend(float temperature, float distance) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi не подключен!");
    return;
  }

  Serial.println("Отправка данных на бэкенд...");

  // Создаем JSON документ
  DynamicJsonDocument doc(1024);
  
  // Формируем данные
  doc["timestamp"] = millis();
  
  // Магнитометр
  JsonObject magnetometer = doc.createNestedObject("magnetometer");
  magnetometer["x"] = TlvLayer.getX();
  magnetometer["y"] = TlvLayer.getY();
  magnetometer["z"] = TlvLayer.getZ();
  
  // Другие датчики
  doc["temperature"] = temperature;
  doc["distance"] = distance;
  doc["tds"] = analogRead(TDS_PIN);
  doc["turbidity"] = analogRead(TURB_PIN);
  doc["piezo"] = analogRead(PIEZO_PIN);
  
  // GPS данные
  JsonObject gps_data = doc.createNestedObject("gps");
  if (gps.location.isValid()) {
    gps_data["lat"] = gps.location.lat();
    gps_data["lng"] = gps.location.lng();
    gps_data["altitude"] = gps.altitude.meters();
    gps_data["speed"] = gps.speed.kmph();
  } else {
    gps_data["lat"] = 0.0;
    gps_data["lng"] = 0.0;
    gps_data["altitude"] = 0.0;
    gps_data["speed"] = 0.0;
  }

  // Конвертируем в строку
  String jsonString;
  serializeJson(doc, jsonString);
  
  Serial.print("JSON для отправки: ");
  Serial.println(jsonString);
  
  // Отправляем HTTP POST запрос
  HTTPClient http;
  http.begin(backend_host, backend_port);
  
  // Добавляем заголовки
  http.addHeader("Content-Type", "application/json");
  
  int httpResponseCode = http.POST("/api/esp32/data", jsonString);
  
  Serial.print("Код ответа сервера: ");
  Serial.println(httpResponseCode);
  
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.print("Ответ сервера: ");
    Serial.println(response);
  } else {
    Serial.println("Ошибка отправки запроса");
  }
  
  http.end();
}
