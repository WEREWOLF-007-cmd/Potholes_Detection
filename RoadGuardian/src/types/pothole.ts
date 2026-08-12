export type SeverityLevel = 'low' | 'medium' | 'high';

export interface PotholeLocation {
  latitude: number;
  longitude: number;
}

export interface Pothole {
  _id: string;
  location: PotholeLocation;
  severity: SeverityLevel;
  isVerified: boolean;
  reportCount: number;
  description?: string;
  createdAt: string;
}

export interface NearbyPotholesResponse {
  success: boolean;
  count: number;
  potholes: Pothole[];
}
