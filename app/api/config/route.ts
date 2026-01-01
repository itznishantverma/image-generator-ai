import { NextResponse } from 'next/server';

const AIML_API_URL = 'https://api.aimlapi.com/v1/models';

interface AIMLModel {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

interface AIMLModelsResponse {
  object: string;
  data: AIMLModel[];
}

const IMAGE_MODEL_PATTERNS = [
  'flux',
  'dall-e',
  'stable-diffusion',
  'sdxl',
  'imagen',
  'recraft',
  'ideogram',
  'playground',
  'stability',
  'bytedance/seed',
  'alibaba/qwen-image',
  'alibaba/z-image',
  'google/imagen',
  'google/gemini.*image',
  'reve',
  'gpt-image',
  'seedream',
];

function isImageModel(modelId: string): boolean {
  const lowerModelId = modelId.toLowerCase();
  return IMAGE_MODEL_PATTERNS.some(pattern => {
    if (pattern.includes('.*')) {
      const regex = new RegExp(pattern, 'i');
      return regex.test(lowerModelId);
    }
    return lowerModelId.includes(pattern.toLowerCase());
  });
}

function formatModelName(modelId: string): string {
  const parts = modelId.split('/');
  const name = parts[parts.length - 1];

  return name
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
    .replace(/(\d+)\.(\d+)/g, '$1.$2')
    .replace(/V(\d)/gi, 'v$1')
    .replace(/Xl/g, 'XL')
    .replace(/Ai/g, 'AI')
    .replace(/Sd/g, 'SD');
}

const ASPECT_RATIOS = [
  { value: '1:1', label: 'Square (1:1)', width: 1, height: 1 },
  { value: '16:9', label: 'Landscape (16:9)', width: 16, height: 9 },
  { value: '9:16', label: 'Portrait (9:16)', width: 9, height: 16 },
  { value: '4:3', label: 'Standard (4:3)', width: 4, height: 3 },
  { value: '3:4', label: 'Portrait (3:4)', width: 3, height: 4 },
  { value: '3:2', label: 'Photo (3:2)', width: 3, height: 2 },
  { value: '2:3', label: 'Portrait Photo (2:3)', width: 2, height: 3 },
  { value: '21:9', label: 'Ultrawide (21:9)', width: 21, height: 9 },
  { value: '9:21', label: 'Ultra Portrait (9:21)', width: 9, height: 21 },
];

const RESOLUTIONS = [
  { value: '512', label: '512px (Draft)', baseSize: 512 },
  { value: '768', label: '768px (Standard)', baseSize: 768 },
  { value: '1024', label: '1024px (HD)', baseSize: 1024 },
  { value: '1280', label: '1280px (Full HD)', baseSize: 1280 },
  { value: '1440', label: '1440px (2K)', baseSize: 1440 },
];

export async function GET() {
  try {
    const apiKey = process.env.AIML_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { message: 'API key not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(AIML_API_URL, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AIML API error:', errorText);
      return NextResponse.json(
        { message: 'Failed to fetch configuration from AIML API' },
        { status: response.status }
      );
    }

    const data: AIMLModelsResponse = await response.json();

    const imageModels = data.data
      .filter(model => isImageModel(model.id))
      .map(model => ({
        id: model.id,
        name: formatModelName(model.id),
        owned_by: model.owned_by,
      }))
      .sort((a, b) => {
        const priorityModels = ['flux', 'dall-e', 'stable-diffusion', 'imagen'];
        const aIndex = priorityModels.findIndex(p => a.id.toLowerCase().includes(p));
        const bIndex = priorityModels.findIndex(p => b.id.toLowerCase().includes(p));

        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
        return a.name.localeCompare(b.name);
      });

    return NextResponse.json({
      models: imageModels,
      aspectRatios: ASPECT_RATIOS,
      resolutions: RESOLUTIONS,
      defaults: {
        model: imageModels[0]?.id || 'flux/schnell',
        aspectRatio: '1:1',
        resolution: '1024',
      },
    });
  } catch (error) {
    console.error('Error fetching configuration:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred while fetching configuration' },
      { status: 500 }
    );
  }
}
