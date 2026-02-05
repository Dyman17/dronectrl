import { useState, useEffect } from 'react';
import { getApiUrl, config } from '@/config';

interface AveragedData {
  id: string;
  timestamp: string;
  temperature: number;
  humidity: number;
  pressure: number;
  signal_strength: number;
  accelerometer: {
    x: number;
    y: number;
    z: number;
  };
  avg_spectrum_intensity: number;
  distance?: number;
  tds?: number;
  turbidity?: number;
  gps?: {
    lat: number;
    lng: number;
  };
}

interface DatabaseResponse {
  data: AveragedData[];
  total_records: number;
  time_range_hours?: number;
  collection_interval: string;
}

export const useDatabaseData = (timeRangeHours: number = 24) => {
  const [data, setData] = useState<AveragedData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDatabaseData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(getApiUrl(`/api/database/averaged/filter?hours=${timeRangeHours}`));
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: DatabaseResponse = await response.json();
      setData(result.data || []);
    } catch (err) {
      console.error('Error fetching database data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch database data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatabaseData();
    
    // Обновляем данные с интервалом из конфигурации
    const interval = setInterval(fetchDatabaseData, config.REFRESH_INTERVALS.DATABASE);
    
    return () => clearInterval(interval);
  }, [timeRangeHours]);

  return {
    data,
    loading,
    error,
    refetch: fetchDatabaseData,
  };
};
