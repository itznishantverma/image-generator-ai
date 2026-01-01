'use client';

interface LoadingSkeletonProps {
  aspectRatio: string;
}

function getAspectRatioClass(ratio: string): string {
  const ratioMap: Record<string, string> = {
    '1:1': 'aspect-square',
    '16:9': 'aspect-video',
    '9:16': 'aspect-[9/16]',
    '4:3': 'aspect-[4/3]',
    '3:4': 'aspect-[3/4]',
    '3:2': 'aspect-[3/2]',
    '2:3': 'aspect-[2/3]',
    '21:9': 'aspect-[21/9]',
    '9:21': 'aspect-[9/21]',
  };
  return ratioMap[ratio] || 'aspect-square';
}

export function LoadingSkeleton({ aspectRatio }: LoadingSkeletonProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`${getAspectRatioClass(aspectRatio)} relative overflow-hidden rounded-xl bg-slate-800/50 border border-slate-700`}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-slate-800/0 via-slate-700/50 to-slate-800/0 animate-shimmer" />

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-slate-600 border-t-cyan-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-slate-800/80 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-cyan-500 animate-pulse" />
              </div>
            </div>
          </div>

          <div className="text-center space-y-2">
            <p className="text-slate-300 font-medium">Creating your masterpiece</p>
            <p className="text-slate-500 text-sm">This may take a moment...</p>
          </div>

          <div className="flex gap-1 mt-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.3s]" />
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.15s]" />
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" />
          </div>
        </div>
      </div>
    </div>
  );
}
