import React from 'react';
import { Pause, Play } from 'lucide-react';

interface FloatingAudioControlProps {
  visible: boolean;
  musicEnabled: boolean;
  musicTitle: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}

export const FloatingAudioControl: React.FC<FloatingAudioControlProps> = ({
  visible,
  musicEnabled,
  musicTitle,
  isMusicPlaying,
  onToggleMusic,
}) => {
  if (!visible || !musicEnabled) return null;

  return (
    <button
      type="button"
      onClick={onToggleMusic}
      title={isMusicPlaying ? `Jeda musik: ${musicTitle}` : `Putar musik: ${musicTitle}`}
      aria-label={isMusicPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
      style={{ backgroundColor: 'var(--t-audio-bg)' }}
      className="fixed top-3 right-4 sm:top-5 sm:right-8 z-40 inline-flex items-center gap-2 pl-2.5 pr-1 py-1 rounded-full border border-t-accent/45 backdrop-blur-md text-t-ink transition cursor-pointer"
    >
      {isMusicPlaying ? (
        <div className="flex items-end gap-0.5 h-2.5" aria-hidden="true">
          <span
            className="w-[1.5px] bg-t-accent-dark rounded-full animate-[eqBar_0.8s_ease-in-out_infinite]"
            style={{ height: '65%' }}
          />
          <span
            className="w-[1.5px] bg-t-accent rounded-full animate-[eqBar_0.6s_ease-in-out_0.2s_infinite]"
            style={{ height: '100%' }}
          />
          <span
            className="w-[1.5px] bg-t-accent-dark rounded-full animate-[eqBar_0.9s_ease-in-out_0.35s_infinite]"
            style={{ height: '45%' }}
          />
        </div>
      ) : (
        <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-t-accent-dark hidden sm:inline">
          Audio
        </span>
      )}

      <span className="gloss-button w-6 h-6 rounded-full flex items-center justify-center">
        {isMusicPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5 ml-0.5" />}
      </span>
    </button>
  );
};
