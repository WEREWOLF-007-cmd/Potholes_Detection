import apiService from './apiService';
import { ActiveRide } from '../types/ride';

export interface RideRecord {
  _id: string;
  startTime: string;
  endTime: string;
  distance: number;
  duration: number;
  avgSpeed: number;
  maxSpeed: number;
  potholeCount: number;
  createdAt: string;
}

export const rideService = {
  async saveRide(ride: ActiveRide) {
    const payload = {
      startTime: ride.startTime,
      endTime: Date.now(),
      distance: ride.stats.distance,
      duration: ride.stats.duration,
      avgSpeed: ride.stats.avgSpeed,
      maxSpeed: ride.stats.maxSpeed,
      potholeCount: ride.stats.potholeCount,
      route: ride.route.map((p) => ({
        latitude: p.latitude,
        longitude: p.longitude,
        timestamp: p.timestamp,
      })),
    };
    const res = await apiService.post('/rides', payload);
    return res.data;
  },

  async getRides(): Promise<{ success: boolean; rides: RideRecord[] }> {
    const res = await apiService.get('/rides');
    return res.data;
  },
};
