import { useState, useEffect } from 'react';
import { getWsUrl } from '@/config';
import { useWebSocket } from './useWebSocket'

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
    pressure: number;
    accelerometer: { x: number; y: number; z: number };
    spectrometer: { time: string; value: number }[];
    tds: number;
    turbidity: number;
    piezo: number;
    distance: number;
  };
}

export const useDroneData = () => {
  const { isConnected, systemState, sensorData } = useWebSocket(getWsUrl())

  // Трансформируем данные с бэка в формат DroneData
  const droneData: DroneData = {
    isOnline: isConnected && (systemState?.esp32.connected || false),
    battery: 85, // Будет приходить с бэка
    temperature: sensorData?.temperature || 20,
    safetyIndex: 94, // Будет приходить с бэка
    signalStrength: systemState?.esp32.connected ? 87 : 0,
    altitude: sensorData?.gps?.altitude || 0,
    speed: sensorData?.gps?.speed || 0,
    gps: {
      lat: sensorData?.gps?.latitude || 55.7558,
      lng: sensorData?.gps?.longitude || 37.6173,
      heading: 45, // Будет приходить с бэка
    },
    sensors: {
      pressure: sensorData?.pressure || 0,
      accelerometer: sensorData?.accelerometer || { x: 0, y: 0, z: 0 },
      spectrometer: sensorData?.spectrometer ? 
        sensorData.spectrometer.wavelengths.map((w, i) => ({
          time: `${w}nm`,
          value: sensorData?.spectrometer?.intensities[i] || 0
        })) : [],
      tds: sensorData?.tds || 0,
      turbidity: sensorData?.turbidity || 0,
      piezo: sensorData?.piezo || 0,
      distance: sensorData?.distance || 0,
    },
  }

  return { 
    data: droneData, 
    isConnected 
  }
}
