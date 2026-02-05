import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatusCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "stable";
  trendValue?: string;
  status?: "success" | "warning" | "destructive" | "default";
  className?: string;
}

export const StatusCard = ({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  trendValue,
  status = "default",
  className,
}: StatusCardProps) => {
  const statusColors = {
    success: "text-success border-success/30 bg-success/5",
    warning: "text-warning border-warning/30 bg-warning/5",
    destructive: "text-destructive border-destructive/30 bg-destructive/5",
    default: "text-primary border-primary/30 bg-primary/5",
  };

  return (
    <div className={cn(
      "glass-panel rounded-xl p-5 relative overflow-hidden group transition-all duration-300 hover:border-primary/50",
      className
    )}>
      {/* Scan line effect */}
      <div className="absolute inset-0 scan-line opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={cn(
            "p-2.5 rounded-lg border",
            statusColors[status]
          )}>
            <Icon className="w-5 h-5" />
          </div>
          
          {trend && trendValue && (
            <div className={cn(
              "text-xs font-mono px-2 py-1 rounded",
              trend === "up" && "text-success bg-success/10",
              trend === "down" && "text-destructive bg-destructive/10",
              trend === "stable" && "text-muted-foreground bg-muted"
            )}>
              {trend === "up" && "↑"} {trend === "down" && "↓"} {trendValue}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-foreground">
              {value}
            </span>
            {unit && (
              <span className="text-sm text-muted-foreground">{unit}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};