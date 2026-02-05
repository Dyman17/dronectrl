import { cn } from "@/lib/utils";
import { Battery, Thermometer, Shield, Signal, Gauge } from "lucide-react";

interface DroneStatusProps {
  isOnline: boolean;
  battery: number;
  temperature: number;
  safetyIndex: number;
  signalStrength: number;
  altitude: number;
  speed: number;
}

export const DroneStatus = ({
  isOnline,
  battery,
  temperature,
  safetyIndex,
  signalStrength,
  altitude,
  speed,
}: DroneStatusProps) => {
  const getBatteryColor = () => {
    if (battery > 60) return "text-success";
    if (battery > 30) return "text-warning";
    return "text-destructive";
  };

  const getTemperatureColor = () => {
    if (temperature < 40) return "text-success";
    if (temperature < 60) return "text-warning";
    return "text-destructive";
  };

  return (
    <div className="glass-panel rounded-xl p-6 relative overflow-hidden">
      {/* Status indicator */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Drone Status</h3>
        <div className="flex items-center gap-2">
          <span className={cn(
            "relative flex h-3 w-3",
          )}>
            {isOnline && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
            )}
            <span className={cn(
              "relative inline-flex rounded-full h-3 w-3",
              isOnline ? "bg-success" : "bg-destructive"
            )} />
          </span>
          <span className={cn(
            "text-sm font-medium",
            isOnline ? "text-success" : "text-destructive"
          )}>
            {isOnline ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
      </div>

      {/* Main metrics */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Battery */}
        <div className="bg-secondary/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Battery className={cn("w-4 h-4", getBatteryColor())} />
            <span className="text-xs text-muted-foreground uppercase">Battery</span>
          </div>
          <div className="flex items-end gap-1">
            <span className={cn("text-3xl font-bold font-mono", getBatteryColor())}>
              {battery}
            </span>
            <span className="text-sm text-muted-foreground mb-1">%</span>
          </div>
          <div className="mt-2 h-1.5 bg-secondary rounded-full overflow-hidden">
            <div 
              className={cn("h-full rounded-full transition-all", getBatteryColor().replace('text-', 'bg-'))}
              style={{ width: `${battery}%` }}
            />
          </div>
        </div>

        {/* Temperature */}
        <div className="bg-secondary/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Thermometer className={cn("w-4 h-4", getTemperatureColor())} />
            <span className="text-xs text-muted-foreground uppercase">Temperature</span>
          </div>
          <div className="flex items-end gap-1">
            <span className={cn("text-3xl font-bold font-mono", getTemperatureColor())}>
              {temperature}
            </span>
            <span className="text-sm text-muted-foreground mb-1">°C</span>
          </div>
        </div>
      </div>

      {/* Secondary metrics */}
      <div className="grid grid-cols-4 gap-3">
        <div className="text-center">
          <Shield className="w-4 h-4 mx-auto text-success mb-1" />
          <p className="text-xs text-muted-foreground">Safety</p>
          <p className="font-mono font-bold text-success">{safetyIndex}%</p>
        </div>
        <div className="text-center">
          <Signal className="w-4 h-4 mx-auto text-primary mb-1" />
          <p className="text-xs text-muted-foreground">Signal</p>
          <p className="font-mono font-bold text-primary">{signalStrength}%</p>
        </div>
        <div className="text-center">
          <Gauge className="w-4 h-4 mx-auto text-warning mb-1" />
          <p className="text-xs text-muted-foreground">Speed</p>
          <p className="font-mono font-bold text-warning">{speed} m/s</p>
        </div>
        <div className="text-center">
          <div className="w-4 h-4 mx-auto text-primary mb-1 font-bold text-xs">ALT</div>
          <p className="text-xs text-muted-foreground">Altitude</p>
          <p className="font-mono font-bold text-primary">{altitude} m</p>
        </div>
      </div>
    </div>
  );
};