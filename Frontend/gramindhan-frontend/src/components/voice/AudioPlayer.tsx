import { useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';

interface AudioPlayerProps {
  url: string;
}

const AudioPlayer = ({ url }: AudioPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    void audio.play();
    setIsPlaying(true);
  };

  return (
    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-200">
      <audio
        ref={audioRef}
        src={url}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        hidden
      />
      <button 
        onClick={togglePlay}
        className="text-primary hover:text-primaryLight transition-colors"
      >
        {isPlaying ? <Pause size={20} /> : <Play size={20} />}
      </button>
      
      <div className="flex-1 h-1 bg-gray-200 rounded-full relative overflow-hidden">
         {isPlaying && (
           <div className="absolute top-0 left-0 h-full bg-primary animate-pulse" style={{ width: '100%' }} />
         )}
      </div>

      <span className="text-xs font-medium text-textSecondary cursor-pointer hover:text-primary">1.0x</span>
    </div>
  );
};

export default AudioPlayer;
