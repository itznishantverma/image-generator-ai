export interface ImageGenerationRequest {
  prompt: string;
  model: string;
  aspect_ratio: string;
  resolution: string;
}

export interface ImageGenerationResponse {
  created: number;
  data: Array<{
    url: string;
    revised_prompt?: string;
  }>;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  model: string;
  aspect_ratio: string;
  resolution: string;
  created_at: Date;
}

export interface SavedImage {
  id: string;
  user_id: string;
  prompt: string;
  image_url: string;
  model: string;
  aspect_ratio: string;
  resolution: string;
  created_at: string;
}

export interface ApiError {
  message: string;
  code?: string;
}

export interface ModelOption {
  id: string;
  name: string;
  owned_by?: string;
}

export interface AspectRatioOption {
  value: string;
  label: string;
  width: number;
  height: number;
}

export interface ResolutionOption {
  value: string;
  label: string;
  baseSize: number;
}

export interface AppConfig {
  models: ModelOption[];
  aspectRatios: AspectRatioOption[];
  resolutions: ResolutionOption[];
  defaults: {
    model: string;
    aspectRatio: string;
    resolution: string;
  };
}

export const FALLBACK_CONFIG: AppConfig = {
  models: [
    { id: 'flux/schnell', name: 'Flux Schnell' },
    { id: 'flux/dev', name: 'Flux Dev' },
    { id: 'dall-e-3', name: 'DALL-E 3' },
  ],
  aspectRatios: [
    { value: '1:1', label: 'Square (1:1)', width: 1, height: 1 },
    { value: '16:9', label: 'Landscape (16:9)', width: 16, height: 9 },
    { value: '9:16', label: 'Portrait (9:16)', width: 9, height: 16 },
    { value: '4:3', label: 'Standard (4:3)', width: 4, height: 3 },
    { value: '3:4', label: 'Portrait (3:4)', width: 3, height: 4 },
  ],
  resolutions: [
    { value: '512', label: '512px (Draft)', baseSize: 512 },
    { value: '768', label: '768px (Standard)', baseSize: 768 },
    { value: '1024', label: '1024px (HD)', baseSize: 1024 },
    { value: '1280', label: '1280px (Full HD)', baseSize: 1280 },
    { value: '1440', label: '1440px (2K)', baseSize: 1440 },
  ],
  defaults: {
    model: 'flux/schnell',
    aspectRatio: '1:1',
    resolution: '1024',
  },
};
