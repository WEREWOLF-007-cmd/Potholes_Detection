import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { storageService } from '../services/storageService';

interface DefaultUser {
  id: string;
  name: string;
  email: string;
  stats: {
    totalDistance: number;
    totalRides: number;
    reportsSubmitted: number;
  };
}

interface AuthContextValue {
  user: DefaultUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
}

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};

export const AuthContext = createContext<{
  user: { id: string; name: string; email: string; stats: { totalDistance: number; totalRides: number; reportsSubmitted: number } } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: () => Promise<void>;
} | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: true,
    isLoading: false,
  });

  // Initialize with a default user on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Create a default user for the app (no authentication required)
      const defaultUser = {
        id: 'default-user',
        name: 'Rider',
        email: 'rider@roadguardian.com',
        stats: {
          totalDistance: 0,
          totalRides: 0,
          reportsSubmitted: 0,
        },
      };

      setState({
        user: defaultUser,
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  // Mock functions - no actual authentication needed
  const login = async () => {
    // No-op - already authenticated
  };

  const register = async () => {
    // No-op - already authenticated
  };

  const logout = async () => {
    // No-op - cannot logout
  };

  const refreshProfile = async () => {
    // No-op
  };

  const changePassword = async () => {
    // No-op
  };

  return (
    <AuthContext.Provider
      value={{
        user: { id: 'default-user', name: 'Rider', email: 'rider@roadguardian.com', stats: { totalDistance: 0, totalRides: 0, reportsSubmitted: 0 } },
        token: 'no-auth-required',
        isAuthenticated: true,
        isLoading: false,
        login: async () => {},
        register: async () => {},
        logout: async () => {},
        refreshProfile: async () => {},
        changePassword: async () => {},
      }}>
    {children}
  </AuthContext.Provider>
};