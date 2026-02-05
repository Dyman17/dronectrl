import { useState, useEffect, useRef, useCallback } from 'react'
import { getWsUrl, config } from '@/config'

export interface SystemState {
  backend: 'online' | 'offline'
  esp32: {
    connected: boolean
    last_seen: string
    reason?: string
  }
  camera: {
    connected: boolean
  }
  data_flow: {
    sensors: boolean
    gps: boolean
    last_data_ms: number
    alive: boolean
  }
}

export interface SensorData {
  timestamp: string
  spectrometer: {
    wavelengths: number[]
    intensities: number[]
  }
  accelerometer: {
    x: number
    y: number
    z: number
  }
  temperature: number
  pressure: number
  tds: number
  turbidity: number
  piezo: number
  distance: number
  gps: {
    latitude: number
    longitude: number
    altitude: number
    speed: number
  }
}

export interface WebSocketMessage {
  type: 'system_state' | 'sensor_data' | 'esp_state' | 'camera_state' | 'data_state' | 'error' | 'info'
  data: any
  timestamp: string
}

export const useWebSocket = (url?: string) => {
  const wsUrl = url || getWsUrl()
  const [isConnected, setIsConnected] = useState(false)
  const [systemState, setSystemState] = useState<SystemState | null>(null)
  const [sensorData, setSensorData] = useState<SensorData | null>(null)
  const [lastEventTime, setLastEventTime] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const ws = useRef<WebSocket | null>(null)
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttempts = useRef(0)
  const maxReconnectAttempts = 5

  const connect = useCallback(() => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      return
    }

    try {
      ws.current = new WebSocket(wsUrl)
      
      ws.current.onopen = () => {
        setIsConnected(true)
        setError(null)
        reconnectAttempts.current = 0
        console.log('WebSocket connected to:', wsUrl)
      }

      ws.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)
          setLastEventTime(Date.now())

          switch (message.type) {
            case 'system_state':
              console.log('Получен system_state:', message.data)
              setSystemState(message.data)
              break
            case 'sensor_data':
              console.log('Получен sensor_data:', message.data)
              setSensorData(message.data)
              break
            case 'esp_state':
              setSystemState(prev => prev ? { ...prev, esp32: message.data } : null)
              break
            case 'camera_state':
              setSystemState(prev => prev ? { ...prev, camera: message.data } : null)
              break
            case 'data_state':
              setSystemState(prev => prev ? { ...prev, data_flow: message.data } : null)
              break
            case 'error':
              setError(message.data.message)
              break
            default:
              console.warn('Unknown message type:', message.type)
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err)
        }
      }

      ws.current.onclose = (event) => {
        setIsConnected(false)
        console.log('WebSocket disconnected:', event.code, event.reason)
        
        // Auto-reconnect logic
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000)
          
          reconnectTimeout.current = setTimeout(() => {
            console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})...`)
            connect()
          }, delay)
        } else {
          setError('Max reconnection attempts reached. Please check backend connection.')
        }
      }

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error)
        setError('WebSocket connection error')
      }

    } catch (err) {
      console.error('Failed to create WebSocket connection:', err)
      setError('Failed to connect to backend')
    }
  }, [wsUrl])

  const disconnect = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current)
      reconnectTimeout.current = null
    }
    
    if (ws.current) {
      ws.current.close()
      ws.current = null
    }
    
    setIsConnected(false)
    reconnectAttempts.current = 0
  }, [])

  const sendMessage = useCallback((message: any) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message))
      return true
    }
    return false
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  // Auto-connect on mount
  useEffect(() => {
    connect()
  }, [connect])

  return {
    isConnected,
    systemState,
    sensorData,
    lastEventTime,
    error,
    connect,
    disconnect,
    sendMessage
  }
}
