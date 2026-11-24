import apiService from './apiService';
import { ENDPOINTS } from '../constants/api';
import { NearbyPotholesResponse, Pothole } from '../types/pothole';
import { PotholeEvent } from '../types/ride';

export const potholeService = {
  async getNearby(latitude: number, longitude: number, radiusKm = 2): Promise<NearbyPotholesResponse> {
    const response = await apiService.get(`${ENDPOINTS.pothole.base}/nearby`, {
      params: { lat: latitude, lng: longitude, radius: radiusKm },
    });
    return response.data;
  },

  async getAll(): Promise<{ success: boolean; count: number; potholes: Pothole[] }> {
    const response = await apiService.get(ENDPOINTS.pothole.base);
    return response.data;
  },

  async create(event: PotholeEvent) {
    const response = await apiService.post(ENDPOINTS.pothole.base, {
      latitude: event.latitude,
      longitude: event.longitude,
      severity: event.severity,
      sensorData: event.sensorData,
    });
    return response.data;
  },

  async report(payload: { latitude: number; longitude: number; severity: string; description?: string; image?: string }) {
    const response = await apiService.post(ENDPOINTS.pothole.base, payload);
    return response.data;
  },

  async verify(potholeId: string) {
    const response = await apiService.put(`${ENDPOINTS.pothole.base}/verify/${potholeId}`);
    return response.data;
  },
};