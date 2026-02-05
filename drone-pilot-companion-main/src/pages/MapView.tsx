import { useEffect, useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Header } from "@/components/layout/Header";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useDroneData } from "@/hooks/useDroneData";
import { Target, Layers, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";

const MapView = () => {
  const { data, isConnected } = useDroneData();
  const { systemState } = useWebSocket();
  const [followDrone, setFollowDrone] = useState(true);
  const [pathHistory, setPathHistory] = useState<[number, number][]>([]);

  // Track drone path
  useEffect(() => {
    setPathHistory((prev) => {
      const newPath = [...prev, [data.gps.lat, data.gps.lng] as [number, number]];
      return newPath.slice(-100);
    });
  }, [data.gps.lat, data.gps.lng]);

  // Mock waypoints
  const waypoints = [
    [55.756, 37.618],
    [55.757, 37.620],
    [55.755, 37.622],
  ];

  return (
    <MainLayout isConnected={isConnected}>
      <Header
        title="Map View"
        subtitle="Drone location and navigation"
      />

      <div className="p-6 space-y-4 animate-fade-in">
        {/* Map controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant={followDrone ? "default" : "outline"}
              size="sm"
              onClick={() => setFollowDrone(!followDrone)}
              className="gap-2"
            >
              <Target className="w-4 h-4" />
              {followDrone ? "Following" : "Follow Drone"}
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <Layers className="w-4 h-4" />
              Layers
            </Button>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-muted-foreground">Drone</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-warning" />
              <span className="text-muted-foreground">Waypoints</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-success/50" />
              <span className="text-muted-foreground">Geozones</span>
            </div>
          </div>
        </div>

        {/* Map container */}
        <div className="glass-panel rounded-xl overflow-hidden h-[600px] relative">
          {/* Custom Map Visualization */}
          <div className="absolute inset-0 bg-secondary/30">
            {/* Grid overlay */}
            <div className="absolute inset-0 grid grid-cols-12 grid-rows-12">
              {Array.from({ length: 144 }).map((_, i) => (
                <div key={i} className="border border-border/10" />
              ))}
            </div>
            
            {/* Path visualization */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(187, 85%, 53%)" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="hsl(187, 85%, 53%)" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              {pathHistory.length > 1 && (
                <polyline
                  points={pathHistory.map((pos) => {
                    const x = 50 + (pos[1] - 37.617) * 10000;
                    const y = 50 + (55.756 - pos[0]) * 10000;
                    return `${x}%,${y}%`;
                  }).join(' ')}
                  fill="none"
                  stroke="url(#pathGradient)"
                  strokeWidth="2"
                />
              )}
            </svg>
            
            {/* Waypoints */}
            {waypoints.map((pos, i) => {
              const x = 50 + (pos[1] - 37.617) * 10000;
              const y = 50 + (55.756 - pos[0]) * 10000;
              return (
                <div
                  key={i}
                  className="absolute w-4 h-4 rounded-full bg-warning border-2 border-warning-foreground"
                  style={{ 
                    left: `${x}%`, 
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-warning font-mono">
                    WP{i + 1}
                  </span>
                </div>
              );
            })}
            
            {/* Geozones */}
            <div 
              className="absolute rounded-full border-2 border-success/50 bg-success/10"
              style={{
                width: '150px',
                height: '150px',
                left: '45%',
                top: '40%',
                transform: 'translate(-50%, -50%)'
              }}
            />
            <div 
              className="absolute rounded-full border-2 border-warning/50 bg-warning/10"
              style={{
                width: '100px',
                height: '100px',
                left: '35%',
                top: '55%',
                transform: 'translate(-50%, -50%)'
              }}
            />
            
            {/* Drone marker */}
            <div 
              className="absolute flex items-center justify-center"
              style={{
                left: `${50 + (data.gps.lng - 37.617) * 10000}%`,
                top: `${50 + (55.756 - data.gps.lat) * 10000}%`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              {/* Pulse rings */}
              <span className="absolute w-16 h-16 rounded-full bg-primary/30 animate-ping" style={{ animationDuration: '2s' }} />
              <span className="absolute w-12 h-12 rounded-full bg-primary/20 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />
              
              {/* Drone icon */}
              <div className="relative z-10 w-10 h-10 rounded-full bg-primary flex items-center justify-center glow-primary">
                <Navigation 
                  className="w-5 h-5 text-primary-foreground" 
                  style={{ transform: `rotate(${data.gps.heading}deg)` }}
                />
              </div>
            </div>
            
            {/* Crosshairs */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-full h-px bg-primary/10" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="h-full w-px bg-primary/10" />
            </div>
            
            {/* Compass */}
            <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-secondary/80 border border-border/50 flex items-center justify-center">
              <div className="relative w-12 h-12">
                <span className="absolute top-0 left-1/2 -translate-x-1/2 text-xs text-primary font-bold">N</span>
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">S</span>
                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">W</span>
                <span className="absolute right-0 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">E</span>
                <div 
                  className="absolute inset-3 flex items-center justify-center"
                  style={{ transform: `rotate(${-data.gps.heading}deg)` }}
                >
                  <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-primary" />
                </div>
              </div>
            </div>
            
            {/* Scale */}
            <div className="absolute bottom-4 left-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-20 h-1 bg-muted-foreground/50" />
                <span>100m</span>
              </div>
            </div>
            
            {/* Coordinates overlay */}
            <div className="absolute top-4 left-4 bg-secondary/80 rounded-lg p-3 border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Current Position</p>
              <p className="font-mono text-sm text-primary">
                {data.gps.lat.toFixed(6)}°, {data.gps.lng.toFixed(6)}°
              </p>
            </div>
          </div>
        </div>

        {/* Info bar */}
        <div className="glass-panel rounded-xl p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground">Latitude</p>
              <p className="font-mono text-sm text-foreground">{data.gps.lat.toFixed(6)}°</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Longitude</p>
              <p className="font-mono text-sm text-foreground">{data.gps.lng.toFixed(6)}°</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Heading</p>
              <p className="font-mono text-sm text-foreground">{Math.round(data.gps.heading)}°</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Speed</p>
              <p className="font-mono text-sm text-foreground">{data.speed.toFixed(1)} m/s</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Altitude</p>
              <p className="font-mono text-sm text-foreground">{Math.round(data.altitude)} m</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default MapView;