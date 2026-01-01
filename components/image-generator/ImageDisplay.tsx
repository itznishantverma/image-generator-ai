'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Download, ExternalLink, Copy, Check, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { GeneratedImage, AppConfig } from '@/lib/types';

interface ImageDisplayProps {
  image: GeneratedImage;
  config: AppConfig;
}

export function ImageDisplay({ image, config }: ImageDisplayProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(image.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ai-generated-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(image.url, '_blank');
    }
  };

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(image.prompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const modelName = config.models.find(m => m.id === image.model)?.name || image.model;
  const aspectRatioLabel = config.aspectRatios.find(r => r.value === image.aspect_ratio)?.label || image.aspect_ratio;
  const resolutionLabel = config.resolutions.find(r => r.value === image.resolution)?.label || `${image.resolution}px`;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div className="relative group rounded-xl overflow-hidden bg-slate-800/50 border border-slate-700 shadow-2xl shadow-cyan-500/10">
        <div className={`relative w-full ${!imageLoaded ? 'min-h-[400px]' : ''}`}>
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-cyan-500 animate-spin" />
            </div>
          )}
          <Image
            src={image.url}
            alt={image.prompt}
            width={1024}
            height={1024}
            className={`w-full h-auto transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImageLoaded(true)}
            unoptimized
          />
        </div>

        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={handleDownload}
                  className="h-9 w-9 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-sm border border-slate-700"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Download image</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={() => window.open(image.url, '_blank')}
                  className="h-9 w-9 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-sm border border-slate-700"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Open in new tab</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <div className="bg-slate-800/30 rounded-lg border border-slate-700/50 p-4 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span className="text-sm font-medium text-slate-300">Prompt</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
              {image.prompt}
            </p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleCopyPrompt}
                  className="h-8 w-8 text-slate-400 hover:text-slate-200 flex-shrink-0"
                >
                  {isCopied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isCopied ? 'Copied!' : 'Copy prompt'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-700/50">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-700/50 text-xs font-medium text-slate-300">
            {modelName}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-700/50 text-xs font-medium text-slate-300">
            {aspectRatioLabel}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-700/50 text-xs font-medium text-slate-300">
            {resolutionLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
