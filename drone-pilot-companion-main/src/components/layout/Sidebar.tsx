import { NavLink, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Activity, 
  Map, 
  Settings, 
  Radio,
  Wifi,
  WifiOff,
  Camera,
  Database
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getWsUrl } from "@/config";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/sensors", label: "Sensors", icon: Activity },
  { path: "/map", label: "Map View", icon: Map },
  { path: "/camera", label: "Camera", icon: Camera },
  { path: "/database", label: "Database", icon: Database },
  { path: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  isConnected: boolean;
}

export const Sidebar = ({ isConnected }: SidebarProps) => {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 glass-panel border-r border-border/50 flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Radio className="w-8 h-8 text-primary" />
            <span className={cn(
              "absolute -top-1 -right-1 w-3 h-3 rounded-full",
              isConnected ? "bg-success" : "bg-destructive",
              isConnected && "animate-pulse"
            )} />
          </div>
          <div>
            <h1 className="font-bold text-lg text-foreground">DroneControl</h1>
            <p className="text-xs text-muted-foreground">Mission Control v1.0</p>
          </div>
        </div>
      </div>

      {/* Connection Status */}
      <div className="px-4 py-3 mx-4 mt-4 rounded-lg bg-secondary/50 border border-border/50">
        <div className="flex items-center gap-2">
          {isConnected ? (
            <Wifi className="w-4 h-4 text-success" />
          ) : (
            <WifiOff className="w-4 h-4 text-destructive" />
          )}
          <span className="text-sm font-medium">
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1 font-mono">
          {isConnected ? getWsUrl() : "No connection"}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                "hover:bg-accent/50",
                isActive && "bg-primary/10 border border-primary/30 glow-primary"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )} />
              <span className={cn(
                "font-medium transition-colors",
                isActive ? "text-primary" : "text-foreground"
              )}>
                {item.label}
              </span>
              {isActive && (
                <span className="ml-auto w-2 h-2 rounded-full bg-primary animate-pulse" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border/50">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>System Status</span>
          <span className="font-mono text-success">NOMINAL</span>
        </div>
      </div>
    </aside>
  );
};