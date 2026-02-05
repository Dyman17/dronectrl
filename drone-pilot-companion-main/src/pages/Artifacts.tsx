import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWebSocket } from "@/hooks/useWebSocket";
import { 
  Package, 
  Download, 
  Search, 
  Filter,
  Calendar,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  X,
  Camera
} from "lucide-react";
import { toast } from "sonner";

interface Artifact {
  id: string;
  type: 'material_sample' | 'anomaly' | 'waypoint' | 'photo';
  timestamp: string;
  location: {
    lat: number;
    lng: number;
    altitude: number;
  };
  description: string;
  metadata?: {
    material_type?: string;
    confidence?: number;
    temperature?: number;
    humidity?: number;
    anomaly_type?: string;
    photo_url?: string;
  };
}

const Artifacts = () => {
  const { isConnected } = useWebSocket();
  
  const [artifacts, setArtifacts] = useState<Artifact[]>(() => {
    const saved = localStorage.getItem('droneArtifacts');
    return saved ? JSON.parse(saved) : [
      {
        id: '1',
        type: 'material_sample',
        timestamp: '2026-02-05T14:30:15Z',
        location: { lat: 55.7558, lng: 37.6173, altitude: 120 },
        description: 'Образец грунта с высоким содержанием металлов',
        metadata: {
          material_type: 'metal_ore',
          confidence: 0.87,
          temperature: 22.5,
          humidity: 45
        }
      },
      {
        id: '2',
        type: 'anomaly',
        timestamp: '2026-02-05T14:25:30Z',
        location: { lat: 55.7560, lng: 37.6175, altitude: 125 },
        description: 'Необычное электромагнитное поле',
        metadata: {
          anomaly_type: 'magnetic_anomaly',
          confidence: 0.92
        }
      },
      {
        id: '3',
        type: 'waypoint',
        timestamp: '2026-02-05T14:20:30Z',
        location: { lat: 55.7562, lng: 37.6177, altitude: 118 },
        description: 'Контрольная точка маршрута #3',
      },
      {
        id: '4',
        type: 'photo',
        timestamp: '2026-02-05T14:15:45Z',
        location: { lat: 55.7558, lng: 37.6173, altitude: 120 },
        description: 'Фотография исследуемой области',
        metadata: {
          photo_url: '/api/camera/captures/latest.jpg'
        }
      },
      {
        id: '5',
        type: 'material_sample',
        timestamp: '2026-02-05T14:10:30Z',
        location: { lat: 55.7555, lng: 37.6172, altitude: 122 },
        description: 'Образец растительности',
        metadata: {
          material_type: 'vegetation',
          confidence: 0.73,
          temperature: 21.8,
          humidity: 48
        }
      }
    ];
  });

  const [filter, setFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Сохранение артефактов в localStorage
  useEffect(() => {
    localStorage.setItem('droneArtifacts', JSON.stringify(artifacts));
  }, [artifacts]);

  // Фильтрация артефактов
  const filteredArtifacts = artifacts.filter(artifact => {
    const matchesSearch = artifact.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || artifact.type === filter;
    return matchesSearch && matchesFilter;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'material_sample':
        return <Package className="w-4 h-4 text-blue-500" />;
      case 'anomaly':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'waypoint':
        return <MapPin className="w-4 h-4 text-green-500" />;
      case 'photo':
        return <Camera className="w-4 h-4 text-purple-500" />;
      default:
        return <Package className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'material_sample':
        return 'bg-blue-500/20 border-blue-500 text-blue-500';
      case 'anomaly':
        return 'bg-yellow-500/20 border-yellow-500 text-yellow-500';
      case 'waypoint':
        return 'bg-green-500/20 border-green-500 text-green-500';
      case 'photo':
        return 'bg-purple-500/20 border-purple-500 text-purple-500';
      default:
        return 'bg-gray-500/20 border-gray-500 text-gray-500';
    }
  };

  const exportArtifacts = () => {
    const data = JSON.stringify(artifacts, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `drone-artifacts-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    toast.success('Артефакты экспортированы');
  };

  const clearArtifacts = () => {
    setArtifacts([]);
    localStorage.removeItem('droneArtifacts');
    toast.success('Артефакты очищены');
  };

  return (
    <MainLayout isConnected={isConnected}>
      <Header 
        title="Артефакты" 
        subtitle="Журнал находок и аномалий дрона"
      />
      
      <div className="p-6 space-y-6 animate-fade-in">
        {/* Фильтры и поиск */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Поиск артефактов..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-secondary/50 border border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              className="flex items-center gap-2"
            >
              <Package className="w-4 h-4" />
              Все
            </Button>
            <Button
              variant={filter === 'material_sample' ? 'default' : 'outline'}
              onClick={() => setFilter('material_sample')}
              className="flex items-center gap-2"
            >
              <Package className="w-4 h-4" />
              Материалы
            </Button>
            <Button
              variant={filter === 'anomaly' ? 'default' : 'outline'}
              onClick={() => setFilter('anomaly')}
              className="flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" />
              Аномалии
            </Button>
            <Button
              variant={filter === 'waypoint' ? 'default' : 'outline'}
              onClick={() => setFilter('waypoint')}
              className="flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              Точки
            </Button>
            <Button
              variant={filter === 'photo' ? 'default' : 'outline'}
              onClick={() => setFilter('photo')}
              className="flex items-center gap-2"
            >
              <Camera className="w-4 h-4" />
              Фото
            </Button>
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Всего артефактов</h3>
              <span className="text-2xl font-bold text-primary">{artifacts.length}</span>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Материалы</h3>
              <span className="text-2xl font-bold text-blue-500">
                {artifacts.filter(a => a.type === 'material_sample').length}
              </span>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Аномалии</h3>
              <span className="text-2xl font-bold text-yellow-500">
                {artifacts.filter(a => a.type === 'anomaly').length}
              </span>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Точки маршрута</h3>
              <span className="text-2xl font-bold text-green-500">
                {artifacts.filter(a => a.type === 'waypoint').length}
              </span>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Фото</h3>
              <span className="text-2xl font-bold text-purple-500">
                {artifacts.filter(a => a.type === 'photo').length}
              </span>
            </div>
          </Card>
        </div>

        {/* Список артефактов */}
        <div className="space-y-4">
          {filteredArtifacts.map((artifact) => (
            <Card key={artifact.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getTypeIcon(artifact.type)}
                  <div>
                    <h4 className="font-semibold">{artifact.description}</h4>
                    <Badge variant="secondary" className="ml-2">
                      {artifact.type === 'material_sample' && 'Материал'}
                      {artifact.type === 'anomaly' && 'Аномалия'}
                      {artifact.type === 'waypoint' && 'Точка'}
                      {artifact.type === 'photo' && 'Фото'}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {new Date(artifact.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Метаданные */}
              {artifact.metadata && (
                <div className="mt-3 p-3 bg-secondary/50 rounded-lg space-y-2">
                  <h5 className="font-medium text-sm text-muted-foreground mb-2">Метаданные</h5>
                  
                  {artifact.metadata.material_type && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Тип материала:</span>
                      <span className="font-mono">{artifact.metadata.material_type}</span>
                    </div>
                  )}
                  
                  {artifact.metadata.confidence !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Уверенность:</span>
                      <span className="font-mono">{(artifact.metadata.confidence * 100).toFixed(1)}%</span>
                    </div>
                  )}
                  
                  {artifact.metadata.temperature !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Температура:</span>
                      <span className="font-mono">{artifact.metadata.temperature}°C</span>
                    </div>
                  )}
                  
                  {artifact.metadata.humidity !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Влажность:</span>
                      <span className="font-mono">{artifact.metadata.humidity}%</span>
                    </div>
                  )}
                  
                  {artifact.metadata.anomaly_type !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Тип аномалии:</span>
                      <span className="font-mono">{artifact.metadata.anomaly_type}</span>
                    </div>
                  )}
                  
                  {artifact.metadata.photo_url && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Фото:</span>
                      <img 
                        src={artifact.metadata.photo_url} 
                        alt={artifact.description}
                        className="mt-2 rounded-lg max-w-full h-32 object-cover"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Координаты */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span className="font-mono">
                  {artifact.location.lat.toFixed(6)}, {artifact.location.lng.toFixed(6)}
                </span>
                <span className="ml-2">
                  {artifact.location.altitude}м высоты
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* Управление */}
        <div className="flex justify-between items-center gap-4">
          <div className="text-sm text-muted-foreground">
            Всего: {filteredArtifacts.length} артефактов
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportArtifacts}>
              <Download className="w-4 h-4 mr-2" />
              Экспорт
            </Button>
            <Button variant="outline" onClick={clearArtifacts}>
              <X className="w-4 h-4 mr-2" />
              Очистить
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Artifacts;
