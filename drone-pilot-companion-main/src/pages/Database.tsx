import { MainLayout } from "@/components/layout/MainLayout";
import { Header } from "@/components/layout/Header";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useDroneData } from "@/hooks/useDroneData";
import { useDatabaseData } from "@/hooks/useDatabaseData";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Database as DatabaseIcon, Clock, Thermometer, Activity, Wind, Mountain } from "lucide-react";
import { useState } from "react";

const Database = () => {
  const { data } = useDroneData();
  const { systemState } = useWebSocket();
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h'); // 1h, 6h, 12h, 24h
  
  // Получаем количество часов для API
  const getTimeRangeHours = () => {
    switch (selectedTimeRange) {
      case '1h': return 1;
      case '6h': return 6;
      case '12h': return 12;
      case '24h':
      default: return 24;
    }
  };
  
  const { data: databaseData, loading, error, refetch } = useDatabaseData(getTimeRangeHours());
  
  // Форматируем данные для графиков
  const filteredData = databaseData.map(item => ({
    ...item,
    time: new Date(item.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    accelerometerX: item.accelerometer?.x || 0,
    accelerometerY: item.accelerometer?.y || 0,
    accelerometerZ: item.accelerometer?.z || 0,
    temperature: item.temperature || 0,
    tds: item.tds || 0,
    turbidity: item.turbidity || 0,
    distance: item.distance || 0,
    gpsLat: item.gps?.lat || 0,
    gpsLng: item.gps?.lng || 0,
  }));
  
  const latestData = filteredData[filteredData.length - 1];

  const chartTooltipStyle = {
    contentStyle: {
      background: "hsl(222, 47%, 8%)",
      border: "1px solid hsl(222, 30%, 18%)",
      borderRadius: "8px",
      fontSize: "12px",
    },
    labelStyle: { color: "hsl(210, 40%, 96%)" },
  };

  return (
    <MainLayout>
      <Header
        title="Database"
        subtitle="Historical sensor data and analytics"
      />

      <div className="p-6 space-y-6 animate-fade-in">
        {loading && (
          <div className="glass-panel rounded-xl p-8 text-center">
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-2">
              <DatabaseIcon className="w-5 h-5 animate-spin" />
              <span className="font-medium">Loading database data</span>
            </div>
            <p className="text-sm text-muted-foreground">Please wait while we fetch sensor records...</p>
          </div>
        )}

        {error && (
          <div className="glass-panel rounded-xl p-8 text-center">
            <div className="flex items-center justify-center gap-2 text-destructive mb-2">
              <Activity className="w-5 h-5" />
              <span className="font-medium">Error loading data</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <button 
              onClick={refetch}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && !systemState?.esp32?.connected && (
          <div className="glass-panel rounded-xl p-8 text-center">
            <div className="flex items-center justify-center gap-2 text-warning mb-2">
              <Activity className="w-5 h-5" />
              <span className="font-medium">ESP32 Not Connected</span>
            </div>
            <p className="text-sm text-muted-foreground">Please connect the ESP32 drone to view database data.</p>
          </div>
        )}

        {!loading && !error && systemState?.esp32?.connected && (
          <>
        {/* Статистика и управление */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-panel rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <DatabaseIcon className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Total Records</span>
            </div>
            <p className="font-mono text-2xl font-bold text-foreground">{databaseData.length}</p>
          </div>
          <div className="glass-panel rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-success" />
              <span className="text-sm text-muted-foreground">Last Update</span>
            </div>
            <p className="font-mono text-lg font-bold text-foreground">
              {latestData?.time || 'N/A'}
            </p>
          </div>
          <div className="glass-panel rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Thermometer className="w-5 h-5 text-destructive" />
              <span className="text-sm text-muted-foreground">Avg Temperature</span>
            </div>
            <p className="font-mono text-2xl font-bold text-foreground">
              {(latestData?.temperature || 0).toFixed(1)}°C
            </p>
          </div>
          <div className="glass-panel rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-info" />
              <span className="text-sm text-muted-foreground">Avg Distance</span>
            </div>
            <p className="font-mono text-2xl font-bold text-foreground">
              {(latestData?.distance || 0).toFixed(1)} cm
            </p>
          </div>
        </div>

        {/* Выбор временного диапазона */}
        <div className="glass-panel rounded-xl p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Time Range</h3>
            <div className="flex gap-2">
              {['1h', '6h', '12h', '24h'].map((range) => (
                <button
                  key={range}
                  onClick={() => setSelectedTimeRange(range)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedTimeRange === range
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary/30 text-muted-foreground hover:bg-secondary/50'
                  }`}
                >
                  {range === '1h' ? '1 Hour' : range === '6h' ? '6 Hours' : range === '12h' ? '12 Hours' : '24 Hours'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Графики усредненных данных */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Температура и дистанция */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Temperature & Distance</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                  <XAxis 
                    dataKey="time" 
                    stroke="hsl(215, 20%, 55%)" 
                    fontSize={12}
                    interval="preserveStartEnd"
                  />
                  <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} />
                  <Tooltip {...chartTooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="temperature"
                    stroke="hsl(0, 84%, 60%)"
                    strokeWidth={2}
                    dot={false}
                    name="Temperature (°C)"
                  />
                  <Line
                    type="monotone"
                    dataKey="distance"
                    stroke="hsl(217, 91%, 60%)"
                    strokeWidth={2}
                    dot={false}
                    name="Distance (cm)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* TDS и Turbidity */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Water Quality</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                  <XAxis 
                    dataKey="time" 
                    stroke="hsl(215, 20%, 55%)" 
                    fontSize={12}
                    interval="preserveStartEnd"
                  />
                  <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} />
                  <Tooltip {...chartTooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="tds"
                    stroke="hsl(142, 71%, 45%)"
                    strokeWidth={2}
                    dot={false}
                    name="TDS"
                  />
                  <Line
                    type="monotone"
                    dataKey="turbidity"
                    stroke="hsl(38, 92%, 50%)"
                    strokeWidth={2}
                    dot={false}
                    name="Turbidity"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Акселерометр */}
        <div className="glass-panel rounded-xl p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Accelerometer</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                <XAxis 
                  dataKey="time" 
                  stroke="hsl(215, 20%, 55%)" 
                  fontSize={12}
                  interval="preserveStartEnd"
                />
                <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} />
                <Tooltip {...chartTooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="accelerometerX"
                  stroke="hsl(187, 85%, 53%)"
                  strokeWidth={2}
                  dot={false}
                  name="X-Axis"
                />
                <Line
                  type="monotone"
                  dataKey="accelerometerY"
                  stroke="hsl(38, 92%, 50%)"
                  strokeWidth={2}
                  dot={false}
                  name="Y-Axis"
                />
                <Line
                  type="monotone"
                  dataKey="accelerometerZ"
                  stroke="hsl(142, 71%, 45%)"
                  strokeWidth={2}
                  dot={false}
                  name="Z-Axis"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

          {/* GPS данные */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">GPS Coordinates</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                  <XAxis 
                    dataKey="time" 
                    stroke="hsl(215, 20%, 55%)" 
                    fontSize={12}
                    interval="preserveStartEnd"
                  />
                  <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} />
                  <Tooltip {...chartTooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="gpsLat"
                    stroke="hsl(217, 91%, 60%)"
                    strokeWidth={2}
                    dot={false}
                    name="Latitude"
                  />
                  <Line
                    type="monotone"
                    dataKey="gpsLng"
                    stroke="hsl(0, 84%, 60%)"
                    strokeWidth={2}
                    dot={false}
                    name="Longitude"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
        )}
      </div>
    </MainLayout>
  );
};

export default Database;
