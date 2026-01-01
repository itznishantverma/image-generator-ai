'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/types';

interface ErrorDisplayProps {
  error: ApiError;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorDisplay({ error, onRetry, onDismiss }: ErrorDisplayProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="rounded-xl bg-red-950/30 border border-red-500/30 p-6 text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-400" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-red-300">Generation Failed</h3>
          <p className="text-sm text-red-400/80 max-w-md mx-auto">
            {error.message}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          {onRetry && (
            <Button
              onClick={onRetry}
              variant="outline"
              className="border-red-500/50 text-red-300 hover:bg-red-500/10 hover:text-red-200"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}
          {onDismiss && (
            <Button
              onClick={onDismiss}
              variant="ghost"
              className="text-slate-400 hover:text-slate-300"
            >
              Dismiss
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
