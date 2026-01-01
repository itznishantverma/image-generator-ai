'use client';

import { useState, useRef } from 'react';
import { Sparkles, ImageIcon, Zap, Layers, LogIn, History, PanelLeftClose } from 'lucide-react';
import {
  PromptForm,
  ImageDisplay,
  LoadingSkeleton,
  ErrorDisplay,
  ImageHistory,
} from '@/components/image-generator';
import type { PromptFormRef } from '@/components/image-generator/PromptForm';
import { AuthModal, UserMenu } from '@/components/auth';
import { Button } from '@/components/ui/button';
import { useImageGeneration } from '@/hooks/useImageGeneration';
import { useImageHistory } from '@/hooks/useImageHistory';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useAuth } from '@/contexts/AuthContext';
import { SavedImage } from '@/lib/types';

export default function Home() {
  const {
    generateImage,
    generatedImage,
    isLoading,
    error,
    hasGenerated,
    clearError,
  } = useImageGeneration();

  const { images: historyImages, isLoading: historyLoading, deleteImage, refetch: refetchHistory } = useImageHistory();
  const { config, isLoading: configLoading } = useAppConfig();
  const { user, isLoading: authLoading } = useAuth();

  const [currentAspectRatio, setCurrentAspectRatio] = useState<string>('1:1');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const promptFormRef = useRef<PromptFormRef>(null);

  const handleSubmit = async (request: Parameters<typeof generateImage>[0]) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setCurrentAspectRatio(request.aspect_ratio);
    await generateImage(request);
    refetchHistory();
  };

  const handleSelectFromHistory = (image: SavedImage) => {
    if (promptFormRef.current) {
      promptFormRef.current.setPrompt(image.prompt);
    }
  };

  const showSplitLayout = hasGenerated && user;

  return (
    <div className="min-h-screen bg-grid-pattern flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-teal-500/5 pointer-events-none" />

      <header className="relative z-20 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient hidden sm:inline">AI Image Generator</span>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <Button
                onClick={() => setShowHistory(!showHistory)}
                variant="ghost"
                className="text-slate-400 hover:text-white"
              >
                {showHistory ? (
                  <PanelLeftClose className="w-5 h-5" />
                ) : (
                  <>
                    <History className="w-5 h-5 mr-2" />
                    <span className="hidden sm:inline">History</span>
                  </>
                )}
              </Button>
            )}

            {authLoading ? (
              <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse" />
            ) : user ? (
              <UserMenu />
            ) : (
              <Button
                onClick={() => setShowAuthModal(true)}
                className="bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="relative z-10 flex-1 flex">
        {user && showHistory && (
          <aside className="w-80 border-r border-slate-800/50 bg-slate-900/30 backdrop-blur-sm p-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                History
              </h2>
              <span className="text-xs text-slate-500">{historyImages.length} images</span>
            </div>
            <ImageHistory
              images={historyImages}
              isLoading={historyLoading}
              config={config}
              onDelete={deleteImage}
              onSelect={handleSelectFromHistory}
            />
          </aside>
        )}

        <main className="flex-1 flex flex-col overflow-hidden">
          {!showSplitLayout ? (
            <div className="flex-1 flex flex-col overflow-y-auto">
              <div className="pt-12 pb-8 px-4 text-center">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                  <span className="text-gradient">Create Stunning AI Images</span>
                </h1>

                <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
                  Transform your ideas into stunning visuals. Describe what you want to see,
                  choose your settings, and let AI bring your imagination to life.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-6 mt-8">
                  <FeatureBadge icon={<Zap className="w-4 h-4" />} text="Fast Generation" />
                  <FeatureBadge icon={<Layers className="w-4 h-4" />} text="Multiple Models" />
                  <FeatureBadge icon={<ImageIcon className="w-4 h-4" />} text="High Resolution" />
                </div>
              </div>

              <div className="max-w-4xl mx-auto px-4 pb-16 w-full">
                <section className="bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 md:p-8 shadow-xl">
                  {!user && !authLoading && (
                    <div className="mb-6 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-center">
                      <p className="text-slate-300 text-sm">
                        Please{' '}
                        <button
                          onClick={() => setShowAuthModal(true)}
                          className="text-cyan-400 hover:text-cyan-300 font-medium underline underline-offset-2"
                        >
                          sign in
                        </button>
                        {' '}to generate images
                      </p>
                    </div>
                  )}
                  <PromptForm
                    ref={promptFormRef}
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
                    config={config}
                    configLoading={configLoading}
                  />
                </section>

                <section className="mt-16 text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-800/50 border border-slate-700/50 mb-6">
                    <ImageIcon className="w-10 h-10 text-slate-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-300 mb-2">
                    Ready to create?
                  </h3>
                  <p className="text-slate-500 max-w-md mx-auto">
                    {user
                      ? 'Enter a detailed description above and click Generate to create your first AI image.'
                      : 'Sign in to start generating amazing AI images from your prompts.'}
                  </p>
                </section>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              <div className="lg:w-1/2 p-4 lg:p-8 lg:border-r border-slate-800/50 flex flex-col overflow-y-auto">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Create Image</h2>
                  <p className="text-slate-400 text-sm">Describe your vision and let AI bring it to life</p>
                </div>

                <div className="flex-1 flex flex-col">
                  <section className="bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 shadow-xl">
                    <PromptForm
                      ref={promptFormRef}
                      onSubmit={handleSubmit}
                      isLoading={isLoading}
                      config={config}
                      configLoading={configLoading}
                    />
                  </section>
                </div>
              </div>

              <div className="lg:w-1/2 p-4 lg:p-8 flex flex-col min-h-[400px] lg:min-h-0 overflow-y-auto">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">Result</h2>
                    <p className="text-slate-400 text-sm">
                      {isLoading ? 'Generating your image...' : 'Your generated masterpiece'}
                    </p>
                  </div>
                </div>

                <div className="flex-1 flex items-center justify-center">
                  {isLoading && (
                    <div className="w-full max-w-lg">
                      <LoadingSkeleton aspectRatio={currentAspectRatio} />
                    </div>
                  )}

                  {error && !isLoading && (
                    <div className="w-full max-w-lg">
                      <ErrorDisplay
                        error={error}
                        onDismiss={clearError}
                      />
                    </div>
                  )}

                  {generatedImage && !isLoading && !error && (
                    <div className="w-full max-w-lg">
                      <ImageDisplay image={generatedImage} config={config} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="relative z-10 border-t border-slate-800 py-6 px-4 text-center">
        <p className="text-sm text-slate-500">
          Powered by advanced AI models. Your creativity, amplified.
        </p>
      </footer>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}

function FeatureBadge({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700/50 text-sm text-slate-300">
      <span className="text-cyan-400">{icon}</span>
      {text}
    </div>
  );
}
