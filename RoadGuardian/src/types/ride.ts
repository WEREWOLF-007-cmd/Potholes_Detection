export interface RoutePoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  speed: number;
}

export interface RideStats {
  duration: number;       // seconds
  distance: number;       // km
  avgSpeed: number;       // km/h
  maxSpeed: number;       // km/h
  potholeCount: number;
}

export interface ActiveRide {
  startTime: number;
  route: RoutePoint[];
  stats: RideStats;
  isActive: boolean;
}

export interface SensorReading {
  accelerometerX: number;
  accelerometerY: number;
  accelerometerZ: number;
  verticalAccelerationZ: number;
  gyroscopeMagnitude: number;
  gyroscopeX: number;
  gyroscopeY: number;
  gyroscopeZ: number;
  timestamp: number;
}

export interface PotholeEvent {
  latitude: number;
  longitude: number;
  severity: 'low' | 'medium' | 'high';
  sensorData: {
    accelerometerZ: number;
    gyroscopeX: number;
    verticalAccelerationZ: number;
    gyroscopeMagnitude: number;
    speed: number;
  };
  timestamp: number;
}
