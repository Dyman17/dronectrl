import { useState, useEffect } from "react";

export interface DroneData {
  isOnline: boolean;
  battery: number;
  temperature: number;
  safetyIndex: number;
  signalStrength: number;
  altitude: number;
  speed: number;
  gps: {
    lat: number;
    lng: number;
    heading: number;
  };
  sensors: {
    humidity: number;
    pressure: number;
    accelerometer: { x: number; y: number; z: number };
    spectrometer: { time: string; value: number }[];
  };
}

const generateSpectrometerData = () => {
  return Array.from({ length: 20 }, (_, i) => ({
    time: `${400 + i * 15}nm`,
    value: Math.random() * 100 + Math.sin(i * 0.5) * 30 + 50,
  }));
};

export const useMockData = () => {
  const [data, setData] = useState<DroneData>({
    isOnline: true,
    battery: 85,
    temperature: 42,
    safetyIndex: 94,
    signalStrength: 87,
    altitude: 120,
    speed: 12.5,
    gps: {
      lat: 55.7558,
      lng: 37.6173,
      heading: 45,
    },
    sensors: {
      humidity: 65,
      pressure: 1013,
      accelerometer: { x: 0.1, y: -0.2, z: 9.8 },
      spectrometer: generateSpectrometerData(),
    },
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) => ({
        ...prev,
        battery: Math.max(0, prev.battery - Math.random() * 0.1),
        temperature: prev.temperature + (Math.random() - 0.5) * 2,
        altitude: prev.altitude + (Math.random() - 0.5) * 5,
        speed: Math.max(0, prev.speed + (Math.random() - 0.5) * 2),
        signalStrength: Math.min(100, Math.max(0, prev.signalStrength + (Math.random() - 0.5) * 5)),
        gps: {
          ...prev.gps,
          lat: prev.gps.lat + (Math.random() - 0.5) * 0.0001,
          lng: prev.gps.lng + (Math.random() - 0.5) * 0.0001,
          heading: (prev.gps.heading + (Math.random() - 0.5) * 10 + 360) % 360,
        },
        sensors: {
          ...prev.sensors,
          humidity: Math.min(100, Math.max(0, prev.sensors.humidity + (Math.random() - 0.5) * 2)),
          pressure: prev.sensors.pressure + (Math.random() - 0.5) * 2,
          accelerometer: {
            x: (Math.random() - 0.5) * 0.5,
            y: (Math.random() - 0.5) * 0.5,
            z: 9.8 + (Math.random() - 0.5) * 0.2,
          },
          spectrometer: generateSpectrometerData(),
        },
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return { data, isConnected: data.isOnline };
};