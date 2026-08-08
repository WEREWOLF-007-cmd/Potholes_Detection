import axios from 'axios';

// Connect to the backend
const API_URL = 'http://localhost:5000/api';

export interface Location {
  latitude: number;
  longitude: number;
}

export interface Pothole {
  _id: string;
  location: Location;
  severity: 'low' | 'medium' | 'high';
  isVerified: boolean;
  reportCount: number;
  createdAt: string;
}

export const fetchPotholes = async (): Promise<Pothole[]> => {
  // We use the same /potholes endpoint which returns verified potholes
  const response = await axios.get(`${API_URL}/potholes`);
  return response.data.potholes;
};

export const fetchStats = async () => {
  // Using a mock stats object for the dashboard since we didn't add a dedicated stats endpoint
  // Real implementation would calculate this via an aggregation route on the backend
  return {
    totalReports: 143,
    verifiedPotholes: 89,
    fixedPotholes: 12,
    criticalZones: 4,
  };
};
