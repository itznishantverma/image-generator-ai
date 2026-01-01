import { NextRequest, NextResponse } from 'next/server';
import { ImageGenerationRequest, ImageGenerationResponse } from '@/lib/types';

const AIML_API_URL = 'https://api.aimlapi.com/v1/images/generations';

export async function POST(request: NextRequest) {
  try {
    const body: ImageGenerationRequest = await request.json();

    if (!body.prompt || body.prompt.trim() === '') {
      return NextResponse.json(
        { message: 'Prompt is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.AIML_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { message: 'API key not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(AIML_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: body.prompt,
        model: body.model,
        image_size: getImageSize(body.aspect_ratio, body.resolution),
        n: 1,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Failed to generate image';

      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.error?.message || errorJson.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }

      return NextResponse.json(
        { message: errorMessage },
        { status: response.status }
      );
    }

    const data: ImageGenerationResponse = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}

function getImageSize(aspectRatio: string, resolution: string): string {
  const baseSize = parseInt(resolution, 10) || 1024;

  const ratioMap: Record<string, { width: number; height: number }> = {
    '1:1': { width: 1, height: 1 },
    '16:9': { width: 16, height: 9 },
    '9:16': { width: 9, height: 16 },
    '4:3': { width: 4, height: 3 },
    '3:4': { width: 3, height: 4 },
    '3:2': { width: 3, height: 2 },
    '2:3': { width: 2, height: 3 },
    '21:9': { width: 21, height: 9 },
    '9:21': { width: 9, height: 21 },
  };

  const ratio = ratioMap[aspectRatio] || { width: 1, height: 1 };
  const maxDimension = Math.max(ratio.width, ratio.height);
  const scale = baseSize / maxDimension;

  const width = Math.round((ratio.width * scale) / 32) * 32;
  const height = Math.round((ratio.height * scale) / 32) * 32;

  return `${width}x${height}`;
}
