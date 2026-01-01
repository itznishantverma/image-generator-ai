'use client';

import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ImageGenerationRequest,
  ImageGenerationResponse,
  GeneratedImage,
  ApiError,
} from '@/lib/types';

interface UseImageGenerationReturn {
  generateImage: (request: ImageGenerationRequest) => Promise<void>;
  generatedImage: GeneratedImage | null;
  isLoading: boolean;
  error: ApiError | null;
  hasGenerated: boolean;
  clearError: () => void;
  clearImage: () => void;
}

export function useImageGeneration(): UseImageGenerationReturn {
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  const generateImage = useCallback(async (request: ImageGenerationRequest) => {
    setIsLoading(true);
    setError(null);
    setHasGenerated(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to generate image');
      }

      const imageData = data as ImageGenerationResponse;

      if (imageData.data && imageData.data.length > 0) {
        const imageUrl = imageData.data[0].url;
        const createdAt = new Date(imageData.created * 1000);

        const newImage: GeneratedImage = {
          url: imageUrl,
          prompt: request.prompt,
          model: request.model,
          aspect_ratio: request.aspect_ratio,
          resolution: request.resolution,
          created_at: createdAt,
        };

        setGeneratedImage(newImage);

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('generated_images').insert({
            user_id: user.id,
            prompt: request.prompt,
            image_url: imageUrl,
            model: request.model,
            aspect_ratio: request.aspect_ratio,
            resolution: request.resolution,
          });
        }
      } else {
        throw new Error('No image data received');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError({ message: errorMessage });
      setGeneratedImage(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearImage = useCallback(() => {
    setGeneratedImage(null);
    setHasGenerated(false);
    setError(null);
  }, []);

  return {
    generateImage,
    generatedImage,
    isLoading,
    error,
    hasGenerated,
    clearError,
    clearImage,
  };
}
