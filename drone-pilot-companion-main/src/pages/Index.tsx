import { MainLayout } from "@/components/layout/MainLayout";
import { Header } from "@/components/layout/Header";
import { StatusCard } from "@/components/dashboard/StatusCard";
import { DroneStatus } from "@/components/dashboard/DroneStatus";
import { MiniMap } from "@/components/dashboard/MiniMap";
import { SensorPreview } from "@/components/dashboard/SensorPreview";
import { useDroneData } from "@/hooks/useDroneData";
import { useWebSocket } from "@/hooks/useWebSocket";
import { 
  Wifi, 
  Clock, 
  Target, 
  Cpu,
  Activity,
  AlertTriangle,
  Package,
  MapPin
} from "lucide-react";

const Dashboard = () => {
  const { data, isConnected } = useDroneData();
  const { systemState } = useWebSocket();

  return (
    <MainLayout isConnected={isConnected}>
      <Header 
        title="Mission Dashboard" 
        subtitle="Real-time drone monitoring and control"
      />
      
      <div className="p-6 space-y-6 animate-fade-in">
        {/* Quick stats row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatusCard
            title="Backend Status"
            value={isConnected ? "Online" : "Offline"}
            icon={Wifi}
            status={isConnected ? "success" : "destructive"}
            trend="stable"
            trendValue={systemState?.backend === "online" ? "Connected" : "Disconnected"}
          />
          <StatusCard
            title="ESP32 Status"
            value={systemState?.esp32.connected ? "Connected" : "Disconnected"}
            icon={Activity}
            status={systemState?.esp32.connected ? "success" : "destructive"}
            trend={systemState?.esp32.connected ? "up" : "down"}
            trendValue={systemState?.esp32.last_seen || "Never"}
          />
          <StatusCard
            title="Flight Time"
            value="01:24:35"
            icon={Clock}
            status="default"
            trend="up"
            trendValue="+12min"
          />
          <StatusCard
            title="Data Flow"
            value={systemState?.data_flow.alive ? "Active" : "Inactive"}
            icon={Cpu}
            status={systemState?.data_flow.alive ? "success" : "destructive"}
            trend={systemState?.data_flow.alive ? "up" : "down"}
            trendValue={`${systemState?.data_flow.last_data_ms || 0}ms ago`}
          />
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Drone Status - takes 1 column */}
          <DroneStatus
            isOnline={data.isOnline}
            battery={Math.round(data.battery)}
            temperature={Math.round(data.temperature)}
            safetyIndex={data.safetyIndex}
            signalStrength={Math.round(data.signalStrength)}
            altitude={Math.round(data.altitude)}
            speed={data.speed.toFixed(1) as unknown as number}
          />

          {/* Mini Map - takes 1 column */}
          <MiniMap
            lat={data.gps.lat}
            lng={data.gps.lng}
            heading={Math.round(data.gps.heading)}
          />

          {/* Sensor Preview - takes 1 column */}
          <SensorPreview
            spectrometer={data.sensors.spectrometer}
            humidity={Math.round(data.sensors.humidity)}
            pressure={Math.round(data.sensors.pressure)}
            accelerometer={data.sensors.accelerometer}
          />
        </div>

        {/* Activity log */}
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="space-y-3">
            {[
              { time: "14:32:15", message: "Altitude adjusted to 120m", type: "info" },
              { time: "14:30:42", message: "New GPS waypoint reached", type: "success" },
              { time: "14:28:18", message: "Temperature warning cleared", type: "warning" },
              { time: "14:25:03", message: "Mission checkpoint 3 completed", type: "success" },
            ].map((log, i) => (
              <div key={i} className="flex items-center gap-4 py-2 border-b border-border/50 last:border-0">
                <span className="font-mono text-xs text-muted-foreground">{log.time}</span>
                <span className={`w-2 h-2 rounded-full ${
                  log.type === "success" ? "bg-success" :
                  log.type === "warning" ? "bg-warning" : "bg-primary"
                }`} />
                <span className="text-sm text-foreground">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
