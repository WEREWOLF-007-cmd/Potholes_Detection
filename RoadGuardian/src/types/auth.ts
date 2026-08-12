export interface UserStats {
  totalDistance: number;
  totalRides: number;
  reportsSubmitted: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  stats: UserStats;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  message?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
