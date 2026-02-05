import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Header } from "@/components/layout/Header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWebSocket } from "@/hooks/useWebSocket";
import { getWsUrl, config } from "@/config";
import { 
  Wifi, 
  Camera, 
  Download, 
  Upload, 
  Trash2, 
  RefreshCw,
  Save,
  AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

const Settings = () => {
  const { isConnected, systemState, sendMessage } = useWebSocket();
  
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("droneSettings");
    return saved ? JSON.parse(saved) : {
      wsUrl: getWsUrl(),
      esp32CamIp: "192.168.1.101",
      temperatureUnit: "celsius",
      altitudeUnit: "meters",
      speedUnit: "ms",
      autoReconnect: true,
      dataLogging: true,
      alertsEnabled: true,
    };
  });

  const handleSave = () => {
    localStorage.setItem("droneSettings", JSON.stringify(settings));
    toast.success("Settings saved successfully");
  };

  const handleExport = () => {
    const data = JSON.stringify(settings, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "drone-settings.json";
    a.click();
    toast.success("Settings exported");
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const imported = JSON.parse(e.target?.result as string);
            setSettings(imported);
            toast.success("Settings imported");
          } catch {
            toast.error("Invalid settings file");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleClearData = () => {
    localStorage.clear();
    setSettings({
      wsUrl: getWsUrl(),
      esp32CamIp: "192.168.1.101",
      temperatureUnit: "celsius",
      altitudeUnit: "meters",
      speedUnit: "ms",
      autoReconnect: true,
      dataLogging: true,
      alertsEnabled: true,
    });
    toast.success("All data cleared");
  };

  const handleRestart = () => {
    sendMessage({
      type: "command",
      command: "restart_backend"
    });
    toast.info("Sending restart command to backend...");
  };

  const handleCameraControl = (action: string) => {
    sendMessage({
      type: "command", 
      command: "camera_control",
      action: action
    });
    toast.info(`Camera ${action} command sent...`);
  };

  return (
    <MainLayout isConnected={isConnected}>
      <Header
        title="Settings"
        subtitle="Configure drone connection and preferences"
      />

      <div className="p-6 space-y-6 animate-fade-in max-w-4xl">
        {/* Connection Settings */}
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Wifi className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Connection</h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="wsUrl">WebSocket URL</Label>
              <Input
                id="wsUrl"
                value={settings.wsUrl}
                onChange={(e) => setSettings({ ...settings, wsUrl: e.target.value })}
                placeholder="ws://192.168.1.100:8080"
                className="font-mono bg-secondary/50"
              />
              <p className="text-xs text-muted-foreground">Real-time data connection endpoint</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="esp32Ip">ESP32-CAM IP Address</Label>
              <Input
                id="esp32Ip"
                value={settings.esp32CamIp}
                onChange={(e) => setSettings({ ...settings, esp32CamIp: e.target.value })}
                placeholder="192.168.1.101"
                className="font-mono bg-secondary/50"
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <Label>Auto Reconnect</Label>
                <p className="text-xs text-muted-foreground">Automatically reconnect on disconnect</p>
              </div>
              <Switch
                checked={settings.autoReconnect}
                onCheckedChange={(checked) => setSettings({ ...settings, autoReconnect: checked })}
              />
            </div>
          </div>
        </div>

        {/* Units Settings */}
        <div className="glass-panel rounded-xl p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">Units & Display</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Temperature</Label>
              <Select
                value={settings.temperatureUnit}
                onValueChange={(value) => setSettings({ ...settings, temperatureUnit: value })}
              >
                <SelectTrigger className="bg-secondary/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="celsius">Celsius (°C)</SelectItem>
                  <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                  <SelectItem value="kelvin">Kelvin (K)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Altitude</Label>
              <Select
                value={settings.altitudeUnit}
                onValueChange={(value) => setSettings({ ...settings, altitudeUnit: value })}
              >
                <SelectTrigger className="bg-secondary/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="meters">Meters (m)</SelectItem>
                  <SelectItem value="feet">Feet (ft)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Speed</Label>
              <Select
                value={settings.speedUnit}
                onValueChange={(value) => setSettings({ ...settings, speedUnit: value })}
              >
                <SelectTrigger className="bg-secondary/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ms">m/s</SelectItem>
                  <SelectItem value="kmh">km/h</SelectItem>
                  <SelectItem value="mph">mph</SelectItem>
                  <SelectItem value="knots">knots</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <Label>Data Logging</Label>
                <p className="text-xs text-muted-foreground">Save sensor data locally</p>
              </div>
              <Switch
                checked={settings.dataLogging}
                onCheckedChange={(checked) => setSettings({ ...settings, dataLogging: checked })}
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <Label>Alert Notifications</Label>
                <p className="text-xs text-muted-foreground">Show warnings and alerts</p>
              </div>
              <Switch
                checked={settings.alertsEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, alertsEnabled: checked })}
              />
            </div>
          </div>
        </div>

        {/* Camera Control */}
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Camera className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Camera Control</h3>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => handleCameraControl("capture")}>
              <Camera className="w-4 h-4 mr-2" />
              Capture Photo
            </Button>
            <Button variant="outline" onClick={() => handleCameraControl("stream start")}>
              Start Stream
            </Button>
            <Button variant="outline" onClick={() => handleCameraControl("stream stop")}>
              Stop Stream
            </Button>
          </div>
        </div>

        {/* Data Management */}
        <div className="glass-panel rounded-xl p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">Data Management</h3>
          
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export Settings
            </Button>
            <Button variant="outline" onClick={handleImport}>
              <Upload className="w-4 h-4 mr-2" />
              Import Settings
            </Button>
            <Button variant="outline" className="text-destructive hover:text-destructive" onClick={handleClearData}>
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All Data
            </Button>
          </div>
        </div>

        {/* System Status */}
        <div className="glass-panel rounded-xl p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">System Status</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-foreground">Connection Status</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Backend:</span>
                  <span className={isConnected ? 'text-green-500' : 'text-red-500'}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">WebSocket URL:</span>
                  <span className="font-mono text-xs">{settings.wsUrl}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ESP32-CAM IP:</span>
                  <span className="font-mono text-xs">{settings.esp32CamIp}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-foreground">Data Flow</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sensors:</span>
                  <span className={systemState?.data_flow.sensors ? 'text-green-500' : 'text-red-500'}>
                    {systemState?.data_flow.sensors ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">GPS:</span>
                  <span className={systemState?.data_flow.gps ? 'text-green-500' : 'text-red-500'}>
                    {systemState?.data_flow.gps ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Camera:</span>
                  <span className={systemState?.camera.connected ? 'text-green-500' : 'text-red-500'}>
                    {systemState?.camera.connected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Actions */}
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <h3 className="text-lg font-semibold text-foreground">System Actions</h3>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={handleRestart}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Restart System
            </Button>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} className="gap-2">
            <Save className="w-4 h-4" />
            Save Settings
          </Button>
        </div>
      </div>
    </MainLayout>
  );
};

export default Settings;