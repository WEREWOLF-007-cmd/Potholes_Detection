import { useState, useEffect, useCallback } from 'react';
import { potholeService } from '../services/potholeService';
import { Pothole } from '../types/pothole';

export const usePotholes = () => {
  const [potholes, setPotholes] = useState<Pothole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await potholeService.getAll();
      setPotholes(res.potholes);
    } catch (e: any) {
      setError(e.message || 'Failed to load potholes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { potholes, loading, error, refresh: fetch };
};
