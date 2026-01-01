'use client';

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Sparkles, Wand2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ImageGenerationRequest, AppConfig } from '@/lib/types';

interface PromptFormProps {
  onSubmit: (request: ImageGenerationRequest) => Promise<void>;
  isLoading: boolean;
  config: AppConfig;
  configLoading: boolean;
}

export interface PromptFormRef {
  setPrompt: (prompt: string) => void;
}

export const PromptForm = forwardRef<PromptFormRef, PromptFormProps>(
  function PromptForm({ onSubmit, isLoading, config, configLoading }, ref) {
    const [prompt, setPrompt] = useState('');
    const [model, setModel] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<string>('');
    const [resolution, setResolution] = useState<string>('');
    const [promptError, setPromptError] = useState('');

    useImperativeHandle(ref, () => ({
      setPrompt: (newPrompt: string) => {
        setPrompt(newPrompt);
        setPromptError('');
      },
    }));

    useEffect(() => {
      if (config.defaults && !model) {
        setModel(config.defaults.model);
        setAspectRatio(config.defaults.aspectRatio);
        setResolution(config.defaults.resolution);
      }
    }, [config.defaults, model]);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (!prompt.trim()) {
        setPromptError('Please enter a prompt to generate an image');
        return;
      }

      setPromptError('');
      await onSubmit({
        prompt: prompt.trim(),
        model,
        aspect_ratio: aspectRatio,
        resolution,
      });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="prompt" className="text-base font-medium text-slate-200">
            Describe your image
          </Label>
          <div className="relative">
            <Textarea
              id="prompt"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (promptError) setPromptError('');
              }}
              placeholder="A serene mountain landscape at sunset with golden light reflecting off a crystal-clear lake, photorealistic, 8K quality..."
              className="min-h-[140px] resize-none bg-slate-900/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20 text-base leading-relaxed"
              disabled={isLoading}
            />
            {promptError && (
              <p className="mt-2 text-sm text-red-400">{promptError}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="model" className="text-sm font-medium text-slate-300">
              Model
              {configLoading && (
                <Loader2 className="inline-block w-3 h-3 ml-2 animate-spin text-cyan-500" />
              )}
            </Label>
            {configLoading ? (
              <Skeleton className="h-10 w-full bg-slate-800" />
            ) : (
              <Select value={model} onValueChange={setModel} disabled={isLoading}>
                <SelectTrigger
                  id="model"
                  className="bg-slate-900/50 border-slate-700 text-slate-100 focus:border-cyan-500 focus:ring-cyan-500/20"
                >
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700 max-h-[300px]">
                  {config.models.map((m) => (
                    <SelectItem
                      key={m.id}
                      value={m.id}
                      className="text-slate-100 focus:bg-slate-700 focus:text-slate-100"
                    >
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="aspect-ratio" className="text-sm font-medium text-slate-300">
              Aspect Ratio
            </Label>
            {configLoading ? (
              <Skeleton className="h-10 w-full bg-slate-800" />
            ) : (
              <Select
                value={aspectRatio}
                onValueChange={setAspectRatio}
                disabled={isLoading}
              >
                <SelectTrigger
                  id="aspect-ratio"
                  className="bg-slate-900/50 border-slate-700 text-slate-100 focus:border-cyan-500 focus:ring-cyan-500/20"
                >
                  <SelectValue placeholder="Select ratio" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {config.aspectRatios.map((ratio) => (
                    <SelectItem
                      key={ratio.value}
                      value={ratio.value}
                      className="text-slate-100 focus:bg-slate-700 focus:text-slate-100"
                    >
                      {ratio.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="resolution" className="text-sm font-medium text-slate-300">
              Resolution
            </Label>
            {configLoading ? (
              <Skeleton className="h-10 w-full bg-slate-800" />
            ) : (
              <Select
                value={resolution}
                onValueChange={setResolution}
                disabled={isLoading}
              >
                <SelectTrigger
                  id="resolution"
                  className="bg-slate-900/50 border-slate-700 text-slate-100 focus:border-cyan-500 focus:ring-cyan-500/20"
                >
                  <SelectValue placeholder="Select resolution" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {config.resolutions.map((res) => (
                    <SelectItem
                      key={res.value}
                      value={res.value}
                      className="text-slate-100 focus:bg-slate-700 focus:text-slate-100"
                    >
                      {res.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading || configLoading}
          className="w-full h-12 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-semibold text-base shadow-lg shadow-cyan-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Sparkles className="w-5 h-5 mr-2 animate-pulse" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5 mr-2" />
              Generate Image
            </>
          )}
        </Button>
      </form>
    );
  }
);
