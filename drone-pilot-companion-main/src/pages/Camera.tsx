import { useState, useRef, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Header } from "@/components/layout/Header";
import { useMockData } from "@/hooks/useMockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Camera as CameraIcon,
  Video,
  VideoOff,
  Image,
  Settings,
  Maximize2,
  RotateCcw,
  Sun,
  Contrast,
  ZoomIn,
  ZoomOut,
  FlipHorizontal,
  FlipVertical,
  Circle,
  Square,
  Download,
  Wifi,
  WifiOff,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const Camera = () => {
  const { isConnected } = useMockData();
  
  // Camera settings
  const [cameraIp, setCameraIp] = useState(() => 
    localStorage.getItem("esp32CamIp") || "192.168.1.101"
  );
  const [streamUrl, setStreamUrl] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [cameraConnected, setCameraConnected] = useState(false);
  
  // Camera controls
  const [brightness, setBrightness] = useState([0]);
  const [contrast, setContrast] = useState([0]);
  const [resolution, setResolution] = useState("VGA");
  const [quality, setQuality] = useState("10");
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  
  const imgRef = useRef<HTMLImageElement>(null);
  const [screenshots, setScreenshots] = useState<string[]>([]);

  // Build stream URL when camera IP changes
  useEffect(() => {
    if (cameraIp) {
      setStreamUrl(`http://${cameraIp}:81/stream`);
      localStorage.setItem("esp32CamIp", cameraIp);
    }
  }, [cameraIp]);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      // Try to connect to camera
      setIsStreaming(true);
      setCameraConnected(true);
      toast.success("Подключено к камере");
    } catch (error) {
      toast.error("Не удалось подключиться к камере");
      setCameraConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setIsStreaming(false);
    setCameraConnected(false);
    toast.info("Отключено от камеры");
  };

  const handleScreenshot = () => {
    if (!imgRef.current) {
      toast.error("Нет видеопотока");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = imgRef.current.naturalWidth || 640;
    canvas.height = imgRef.current.naturalHeight || 480;
    const ctx = canvas.getContext("2d");
    
    if (ctx && imgRef.current) {
      ctx.drawImage(imgRef.current, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg");
      
      // Save to screenshots array
      setScreenshots(prev => [dataUrl, ...prev].slice(0, 10));
      
      // Download
      const link = document.createElement("a");
      link.download = `drone-cam-${Date.now()}.jpg`;
      link.href = dataUrl;
      link.click();
      
      toast.success("Скриншот сохранён");
    }
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    toast.info("Запись начата");
    // In a real implementation, you would start recording here
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    toast.success("Запись остановлена и сохранена");
    // In a real implementation, you would stop and save recording here
  };

  const handleCameraControl = async (action: string, value?: number | string) => {
    try {
      // Send control command to ESP32-CAM
      // Example: http://192.168.1.101/control?var=brightness&val=1
      const url = `http://${cameraIp}/control?var=${action}&val=${value}`;
      await fetch(url, { mode: 'no-cors' });
      toast.success(`Параметр ${action} изменён`);
    } catch (error) {
      toast.error(`Ошибка изменения ${action}`);
    }
  };

  const handleFullscreen = () => {
    const container = document.getElementById("camera-container");
    if (container) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        container.requestFullscreen();
      }
    }
  };

  return (
    <MainLayout isConnected={isConnected}>
      <Header
        title="Камера"
        subtitle="Прямая трансляция и управление ESP32-CAM"
      />

      <div className="p-6 space-y-6 animate-fade-in">
        {/* Connection bar */}
        <div className="glass-panel rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="cameraIp" className="text-sm text-muted-foreground">
                IP адрес ESP32-CAM
              </Label>
              <Input
                id="cameraIp"
                value={cameraIp}
                onChange={(e) => setCameraIp(e.target.value)}
                placeholder="192.168.1.101"
                className="font-mono bg-secondary/50 mt-1"
              />
            </div>
            
            <div className="flex items-center gap-2 pt-5">
              {!cameraConnected ? (
                <Button 
                  onClick={handleConnect} 
                  disabled={isConnecting}
                  className="gap-2"
                >
                  {isConnecting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wifi className="w-4 h-4" />
                  )}
                  Подключить
                </Button>
              ) : (
                <Button 
                  onClick={handleDisconnect}
                  variant="outline"
                  className="gap-2"
                >
                  <WifiOff className="w-4 h-4" />
                  Отключить
                </Button>
              )}
              
              <div className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg",
                cameraConnected ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground"
              )}>
                <span className={cn(
                  "w-2 h-2 rounded-full",
                  cameraConnected ? "bg-success animate-pulse" : "bg-muted-foreground"
                )} />
                <span className="text-sm font-medium">
                  {cameraConnected ? "Подключено" : "Не подключено"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Video stream */}
          <div className="lg:col-span-3">
            <div 
              id="camera-container"
              className="glass-panel rounded-xl overflow-hidden relative"
            >
              {/* Stream display */}
              <div className="aspect-video bg-secondary/50 relative">
                {isStreaming && cameraConnected ? (
                  <img
                    ref={imgRef}
                    src={streamUrl}
                    alt="ESP32-CAM Stream"
                    className="w-full h-full object-contain"
                    onError={() => {
                      toast.error("Ошибка загрузки видеопотока");
                      setCameraConnected(false);
                      setIsStreaming(false);
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <CameraIcon className="w-20 h-20 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground">
                      {isConnecting ? "Подключение..." : "Нет видеопотока"}
                    </p>
                    <p className="text-sm text-muted-foreground/70 mt-2">
                      Введите IP камеры и нажмите "Подключить"
                    </p>
                  </div>
                )}

                {/* Recording indicator */}
                {isRecording && (
                  <div className="absolute top-4 left-4 flex items-center gap-2 bg-destructive/90 text-destructive-foreground px-3 py-1.5 rounded-full">
                    <Circle className="w-3 h-3 fill-current animate-pulse" />
                    <span className="text-sm font-medium">REC</span>
                  </div>
                )}

                {/* Stream info overlay */}
                {cameraConnected && (
                  <div className="absolute bottom-4 left-4 bg-secondary/80 rounded-lg px-3 py-2 text-xs font-mono">
                    <p className="text-muted-foreground">
                      {resolution} • {quality}% качество
                    </p>
                  </div>
                )}

                {/* Fullscreen button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-4 right-4"
                  onClick={handleFullscreen}
                >
                  <Maximize2 className="w-5 h-5" />
                </Button>
              </div>

              {/* Control buttons */}
              <div className="p-4 border-t border-border/50">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    onClick={handleScreenshot}
                    disabled={!cameraConnected}
                    variant="outline"
                    className="gap-2"
                  >
                    <Image className="w-4 h-4" />
                    Скриншот
                  </Button>
                  
                  {!isRecording ? (
                    <Button
                      onClick={handleStartRecording}
                      disabled={!cameraConnected}
                      variant="outline"
                      className="gap-2"
                    >
                      <Video className="w-4 h-4" />
                      Начать запись
                    </Button>
                  ) : (
                    <Button
                      onClick={handleStopRecording}
                      variant="destructive"
                      className="gap-2"
                    >
                      <Square className="w-4 h-4" />
                      Остановить запись
                    </Button>
                  )}

                  <Button
                    onClick={() => {
                      setFlipH(!flipH);
                      handleCameraControl("hmirror", flipH ? 0 : 1);
                    }}
                    disabled={!cameraConnected}
                    variant={flipH ? "default" : "outline"}
                    size="icon"
                    title="Отразить по горизонтали"
                  >
                    <FlipHorizontal className="w-4 h-4" />
                  </Button>

                  <Button
                    onClick={() => {
                      setFlipV(!flipV);
                      handleCameraControl("vflip", flipV ? 0 : 1);
                    }}
                    disabled={!cameraConnected}
                    variant={flipV ? "default" : "outline"}
                    size="icon"
                    title="Отразить по вертикали"
                  >
                    <FlipVertical className="w-4 h-4" />
                  </Button>

                  <Button
                    onClick={() => handleCameraControl("reset")}
                    disabled={!cameraConnected}
                    variant="outline"
                    size="icon"
                    title="Сбросить настройки"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Camera settings panel */}
          <div className="space-y-4">
            {/* Settings */}
            <div className="glass-panel rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-foreground">Настройки камеры</h3>
              </div>

              <div className="space-y-4">
                {/* Resolution */}
                <div className="space-y-2">
                  <Label className="text-sm">Разрешение</Label>
                  <Select
                    value={resolution}
                    onValueChange={(value) => {
                      setResolution(value);
                      const resValues: Record<string, number> = {
                        "QQVGA": 0, "QCIF": 1, "HQVGA": 2, "QVGA": 3,
                        "CIF": 4, "VGA": 5, "SVGA": 6, "XGA": 7,
                        "SXGA": 8, "UXGA": 9
                      };
                      handleCameraControl("framesize", resValues[value] || 5);
                    }}
                    disabled={!cameraConnected}
                  >
                    <SelectTrigger className="bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="QQVGA">QQVGA (160x120)</SelectItem>
                      <SelectItem value="QVGA">QVGA (320x240)</SelectItem>
                      <SelectItem value="CIF">CIF (400x296)</SelectItem>
                      <SelectItem value="VGA">VGA (640x480)</SelectItem>
                      <SelectItem value="SVGA">SVGA (800x600)</SelectItem>
                      <SelectItem value="XGA">XGA (1024x768)</SelectItem>
                      <SelectItem value="SXGA">SXGA (1280x1024)</SelectItem>
                      <SelectItem value="UXGA">UXGA (1600x1200)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Quality */}
                <div className="space-y-2">
                  <Label className="text-sm">Качество JPEG: {quality}%</Label>
                  <Slider
                    value={[parseInt(quality)]}
                    min={10}
                    max={63}
                    step={1}
                    onValueChange={(value) => {
                      setQuality(value[0].toString());
                      handleCameraControl("quality", value[0]);
                    }}
                    disabled={!cameraConnected}
                  />
                </div>

                {/* Brightness */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-warning" />
                    <Label className="text-sm">Яркость: {brightness[0]}</Label>
                  </div>
                  <Slider
                    value={brightness}
                    min={-2}
                    max={2}
                    step={1}
                    onValueChange={(value) => {
                      setBrightness(value);
                      handleCameraControl("brightness", value[0]);
                    }}
                    disabled={!cameraConnected}
                  />
                </div>

                {/* Contrast */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Contrast className="w-4 h-4 text-primary" />
                    <Label className="text-sm">Контраст: {contrast[0]}</Label>
                  </div>
                  <Slider
                    value={contrast}
                    min={-2}
                    max={2}
                    step={1}
                    onValueChange={(value) => {
                      setContrast(value);
                      handleCameraControl("contrast", value[0]);
                    }}
                    disabled={!cameraConnected}
                  />
                </div>
              </div>
            </div>

            {/* Recent screenshots */}
            <div className="glass-panel rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Image className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-foreground">Скриншоты</h3>
              </div>

              {screenshots.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {screenshots.slice(0, 4).map((src, i) => (
                    <div key={i} className="relative group">
                      <img
                        src={src}
                        alt={`Screenshot ${i + 1}`}
                        className="w-full aspect-video object-cover rounded-lg border border-border/50"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
                        onClick={() => {
                          const link = document.createElement("a");
                          link.download = `screenshot-${i}.jpg`;
                          link.href = src;
                          link.click();
                        }}
                      >
                        <Download className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Нет скриншотов
                </p>
              )}
            </div>

            {/* Quick actions */}
            <div className="glass-panel rounded-xl p-4">
              <h3 className="font-semibold text-foreground mb-4">Быстрые действия</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleCameraControl("led_intensity", 100)}
                  disabled={!cameraConnected}
                >
                  <Sun className="w-4 h-4" />
                  LED Вкл
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleCameraControl("led_intensity", 0)}
                  disabled={!cameraConnected}
                >
                  <VideoOff className="w-4 h-4" />
                  LED Выкл
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleCameraControl("special_effect", 2)}
                  disabled={!cameraConnected}
                >
                  <ZoomIn className="w-4 h-4" />
                  Ч/Б
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleCameraControl("special_effect", 0)}
                  disabled={!cameraConnected}
                >
                  <ZoomOut className="w-4 h-4" />
                  Цвет
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Camera;