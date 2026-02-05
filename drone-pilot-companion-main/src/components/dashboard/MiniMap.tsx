import { MapPin, Navigation } from "lucide-react";

interface MiniMapProps {
  lat: number;
  lng: number;
  heading: number;
}

export const MiniMap = ({ lat, lng, heading }: MiniMapProps) => {
  return (
    <div className="glass-panel rounded-xl p-6 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Location</h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Navigation className="w-3 h-3 text-primary" style={{ transform: `rotate(${heading}deg)` }} />
          <span>{heading}°</span>
        </div>
      </div>

      {/* Map placeholder with grid */}
      <div className="relative h-48 bg-secondary/30 rounded-lg overflow-hidden border border-border/50">
        {/* Grid lines */}
        <div className="absolute inset-0 grid grid-cols-6 grid-rows-6">
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="border border-border/20" />
          ))}
        </div>
        
        {/* Center marker */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            {/* Pulse rings */}
            <span className="absolute inset-0 rounded-full bg-primary/30 animate-pulse-ring" />
            <span className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
            
            {/* Drone icon */}
            <div className="relative z-10 w-10 h-10 rounded-full bg-primary flex items-center justify-center glow-primary">
              <MapPin className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>
        </div>

        {/* Crosshairs */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-full h-px bg-primary/20" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-full w-px bg-primary/20" />
        </div>
      </div>

      {/* Coordinates */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="bg-secondary/30 rounded-lg p-3">
          <p className="text-xs text-muted-foreground mb-1">Latitude</p>
          <p className="font-mono text-sm text-primary">{lat.toFixed(6)}°</p>
        </div>
        <div className="bg-secondary/30 rounded-lg p-3">
          <p className="text-xs text-muted-foreground mb-1">Longitude</p>
          <p className="font-mono text-sm text-primary">{lng.toFixed(6)}°</p>
        </div>
      </div>
    </div>
  );
};