import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';

export interface LocationData {
  latitude: number;
  longitude: number;
  city: string | null;
  speed: number | null;
}

export const useLocation = () => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setError('Location permission denied.');
      return false;
    }
    setPermissionGranted(true);
    return true;
  }, []);

  const fetchLocation = useCallback(async () => {
    try {
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude, speed } = pos.coords;

      // Reverse geocode to get city name
      const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const city = place?.city || place?.district || place?.region || null;

      setLocation({ latitude, longitude, city, speed });
    } catch (e) {
      setError('Failed to fetch location.');
    }
  }, []);

  useEffect(() => {
    (async () => {
      const granted = await requestPermission();
      if (granted) await fetchLocation();
    })();
  }, []);

  return { location, permissionGranted, error, refresh: fetchLocation };
};
