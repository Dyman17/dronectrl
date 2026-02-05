import { Activity, Droplets, Wind, Zap } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";

interface SensorData {
  time: string;
  value: number;
}

interface SensorPreviewProps {
  spectrometer: SensorData[];
  humidity: number;
  pressure: number;
  accelerometer: { x: number; y: number; z: number };
}

export const SensorPreview = ({
  spectrometer,
  humidity,
  pressure,
  accelerometer,
}: SensorPreviewProps) => {
  return (
    <div className="glass-panel rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Sensor Data</h3>
        <div className="flex items-center gap-1 text-xs text-success">
          <Activity className="w-3 h-3" />
          <span>Live</span>
        </div>
      </div>

      {/* Spectrometer mini chart */}
      <div className="mb-4">
        <p className="text-xs text-muted-foreground mb-2 uppercase">Spectrometer</p>
        <div className="h-20 bg-secondary/30 rounded-lg p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={spectrometer}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="hsl(187, 85%, 53%)"
                strokeWidth={2}
                dot={false}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(222, 47%, 8%)",
                  border: "1px solid hsl(222, 30%, 18%)",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "hsl(210, 40%, 96%)" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Environmental sensors */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-secondary/30 rounded-lg p-3 text-center">
          <Droplets className="w-4 h-4 mx-auto text-primary mb-1" />
          <p className="text-xs text-muted-foreground">Humidity</p>
          <p className="font-mono font-bold text-foreground">{humidity}%</p>
        </div>
        <div className="bg-secondary/30 rounded-lg p-3 text-center">
          <Wind className="w-4 h-4 mx-auto text-warning mb-1" />
          <p className="text-xs text-muted-foreground">Pressure</p>
          <p className="font-mono font-bold text-foreground">{pressure}</p>
        </div>
        <div className="bg-secondary/30 rounded-lg p-3 text-center">
          <Zap className="w-4 h-4 mx-auto text-success mb-1" />
          <p className="text-xs text-muted-foreground">Accel</p>
          <p className="font-mono text-xs text-foreground">
            {accelerometer.x.toFixed(1)}, {accelerometer.y.toFixed(1)}, {accelerometer.z.toFixed(1)}
          </p>
        </div>
      </div>
    </div>
  );
};