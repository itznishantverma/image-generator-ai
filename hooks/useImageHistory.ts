'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { SavedImage } from '@/lib/types';

interface UseImageHistoryReturn {
  images: SavedImage[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  deleteImage: (id: string) => Promise<void>;
}

export function useImageHistory(): UseImageHistoryReturn {
  const [images, setImages] = useState<SavedImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchImages = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setImages([]);
        setIsLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('generated_images')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      setImages(data || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch images';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteImage = useCallback(async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('generated_images')
        .delete()
        .eq('id', id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      setImages(prev => prev.filter(img => img.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete image';
      setError(errorMessage);
    }
  }, []);

  useEffect(() => {
    fetchImages();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchImages();
    });

    return () => subscription.unsubscribe();
  }, [fetchImages]);

  return {
    images,
    isLoading,
    error,
    refetch: fetchImages,
    deleteImage,
  };
}
