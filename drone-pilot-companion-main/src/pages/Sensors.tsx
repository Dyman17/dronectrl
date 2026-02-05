import { MainLayout } from "@/components/layout/MainLayout";
import { Header } from "@/components/layout/Header";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useDroneData } from "@/hooks/useDroneData";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Thermometer, Wind, Gauge, Navigation, Mountain, Activity, Droplets } from "lucide-react";

// Generate spectrometer data for full range
const generateFullSpectrumData = () => {
  return Array.from({ length: 31 }, (_, i) => ({
    wavelength: 400 + i * 10,
    intensity: Math.random() * 60 + Math.sin(i * 0.3) * 30 + 40,
  }));
};

const Sensors = () => {
  const { data } = useDroneData();
  const { systemState } = useWebSocket();
  
  console.log('Sensors: данные из useDroneData:', data);
  console.log('Sensors: температура:', data?.temperature);
  console.log('Sensors: сенсоры:', data?.sensors);
  
  // Защита от undefined данных
  if (!data) {
    return (
      <MainLayout>
        <div className="p-6">
          <h1 className="text-2xl font-bold text-foreground mb-6">Sensor Data</h1>
          <div className="glass-panel rounded-xl p-6">
            <p className="text-muted-foreground">Loading sensor data...</p>
          </div>
        </div>
      </MainLayout>
    );
  }
  
  const spectrumData = generateFullSpectrumData();

  const accelerometerData = [
    { axis: "X", value: data.sensors?.accelerometer?.x || 0, fill: "hsl(187, 85%, 53%)" },
    { axis: "Y", value: data.sensors?.accelerometer?.y || 0, fill: "hsl(38, 92%, 50%)" },
    { axis: "Z", value: data.sensors?.accelerometer?.z || 0, fill: "hsl(142, 71%, 45%)" },
  ];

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
        title="Sensor Data"
        subtitle="Real-time sensor readings and analysis"
      />

      <div className="p-6 space-y-6 animate-fade-in">
        {/* Spectrometer Chart */}
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Spectrometer</h3>
              <p className="text-sm text-muted-foreground">Wavelength range: 400-700nm</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-success">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Live Data
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spectrumData}>
                <defs>
                  <linearGradient id="spectrumGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(187, 85%, 53%)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(187, 85%, 53%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                <XAxis
                  dataKey="wavelength"
                  stroke="hsl(215, 20%, 55%)"
                  fontSize={12}
                  tickFormatter={(value) => `${value}nm`}
                />
                <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} />
                <Tooltip {...chartTooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="intensity"
                  stroke="hsl(187, 85%, 53%)"
                  strokeWidth={2}
                  fill="url(#spectrumGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Accelerometer and Environmental */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Accelerometer 3D */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Accelerometer (m/s²)</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={accelerometerData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                  <XAxis type="number" stroke="hsl(215, 20%, 55%)" fontSize={12} domain={[-10, 10]} />
                  <YAxis type="category" dataKey="axis" stroke="hsl(215, 20%, 55%)" fontSize={12} />
                  <Tooltip {...chartTooltipStyle} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="bg-secondary/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">X-Axis</p>
                <p className="font-mono text-lg text-primary">{(data.sensors?.accelerometer?.x || 0).toFixed(2)}</p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">Y-Axis</p>
                <p className="font-mono text-lg text-warning">{(data.sensors?.accelerometer?.y || 0).toFixed(2)}</p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">Z-Axis</p>
                <p className="font-mono text-lg text-success">{(data.sensors?.accelerometer?.z || 0).toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Environmental Sensors */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Environmental Sensors</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Thermometer className="w-5 h-5 text-destructive" />
                  <span className="text-sm text-muted-foreground">Temperature</span>
                </div>
                <p className="font-mono text-3xl font-bold text-foreground">
                  {Math.round(data.temperature)}°C
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Wind className="w-5 h-5 text-warning" />
                  <span className="text-sm text-muted-foreground">Pressure</span>
                </div>
                <p className="font-mono text-3xl font-bold text-foreground">
                  {Math.round(data.sensors.pressure)} hPa
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Gauge className="w-5 h-5 text-success" />
                  <span className="text-sm text-muted-foreground">Signal</span>
                </div>
                <p className="font-mono text-3xl font-bold text-foreground">
                  {Math.round(data.signalStrength)}%
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Navigation className="w-5 h-5 text-info" />
                  <span className="text-sm text-muted-foreground">Distance</span>
                </div>
                <p className="font-mono text-3xl font-bold text-foreground">
                  {Math.round(data.sensors.distance)} cm
                </p>
              </div>
            </div>
          </div>

          {/* ESP32 Sensors */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">ESP32 Sensors</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Thermometer className="w-5 h-5 text-destructive" />
                  <span className="text-sm text-muted-foreground">Temperature</span>
                </div>
                <p className="font-mono text-2xl font-bold text-foreground">
                  {(data.temperature || 0).toFixed(1)}°C
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Navigation className="w-5 h-5 text-info" />
                  <span className="text-sm text-muted-foreground">Distance</span>
                </div>
                <p className="font-mono text-2xl font-bold text-foreground">
                  {(data.sensors?.distance || 0).toFixed(1)} cm
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Mountain className="w-5 h-5 text-purple" />
                  <span className="text-sm text-muted-foreground">TDS</span>
                </div>
                <p className="font-mono text-2xl font-bold text-foreground">
                  {data.sensors?.tds || 0}
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-5 h-5 text-orange" />
                  <span className="text-sm text-muted-foreground">Turbidity</span>
                </div>
                <p className="font-mono text-2xl font-bold text-foreground">
                  {data.sensors?.turbidity || 0}
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-5 h-5 text-pink" />
                  <span className="text-sm text-muted-foreground">Piezo</span>
                </div>
                <p className="font-mono text-2xl font-bold text-foreground">
                  {data.sensors?.piezo || 0}
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Gauge className="w-5 h-5 text-success" />
                  <span className="text-sm text-muted-foreground">Magnetometer</span>
                </div>
                <p className="font-mono text-sm font-bold text-foreground">
                  X: {(data.sensors?.accelerometer?.x || 0).toFixed(1)}<br/>
                  Y: {(data.sensors?.accelerometer?.y || 0).toFixed(1)}<br/>
                  Z: {(data.sensors?.accelerometer?.z || 0).toFixed(1)}
                </p>
              </div>
            </div>
          </div>

          {/* GPS Data */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">GPS Data</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-secondary/30 rounded-lg p-4 text-center">
                <Navigation className="w-5 h-5 mx-auto text-primary mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Latitude</p>
                <p className="font-mono text-lg font-bold text-foreground">{(data.gps?.lat || 0).toFixed(6)}</p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4 text-center">
                <Navigation className="w-5 h-5 mx-auto text-primary mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Longitude</p>
                <p className="font-mono text-lg font-bold text-foreground">{(data.gps?.lng || 0).toFixed(6)}</p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4 text-center">
                <Mountain className="w-5 h-5 mx-auto text-warning mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Altitude</p>
                <p className="font-mono text-lg font-bold text-foreground">{(data.altitude || 0).toFixed(1)} m</p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-4 text-center">
                <Gauge className="w-5 h-5 mx-auto text-info mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Speed</p>
                <p className="font-mono text-lg font-bold text-foreground">{(data.speed || 0).toFixed(1)} km/h</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Sensors;