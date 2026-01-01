'use client';

import { useState, useEffect, useCallback } from 'react';
import { AppConfig, FALLBACK_CONFIG, ApiError } from '@/lib/types';

interface UseAppConfigReturn {
  config: AppConfig;
  isLoading: boolean;
  error: ApiError | null;
  refetch: () => Promise<void>;
}

let cachedConfig: AppConfig | null = null;

export function useAppConfig(): UseAppConfigReturn {
  const [config, setConfig] = useState<AppConfig>(cachedConfig || FALLBACK_CONFIG);
  const [isLoading, setIsLoading] = useState(!cachedConfig);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchConfig = useCallback(async () => {
    if (cachedConfig) {
      setConfig(cachedConfig);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/config');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch configuration');
      }

      const newConfig: AppConfig = {
        models: data.models || FALLBACK_CONFIG.models,
        aspectRatios: data.aspectRatios || FALLBACK_CONFIG.aspectRatios,
        resolutions: data.resolutions || FALLBACK_CONFIG.resolutions,
        defaults: data.defaults || FALLBACK_CONFIG.defaults,
      };

      cachedConfig = newConfig;
      setConfig(newConfig);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load configuration';
      setError({ message: errorMessage });
      setConfig(FALLBACK_CONFIG);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return {
    config,
    isLoading,
    error,
    refetch: fetchConfig,
  };
}
