import { useNavigate } from 'react-router-dom';
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useMusic } from '@/context/MusicContext';

const MusicWidget = () => {
  const navigate = useNavigate();
  const { 
    isPlaying, 
    currentSong, 
    playPause, 
    nextSong, 
    previousSong 
  } = useMusic();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (currentSong.currentTime / currentSong.duration) * 100;

  const handleWidgetClick = () => {
    navigate('/music');
  };

  const handleControlClick = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation(); // Prevent navigation when clicking controls
    action();
  };

  const handlePlayPause = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation when clicking play/pause
    playPause();
  };

  return (
    <div
      className="widget-card p-6 cursor-pointer text-foreground hover:bg-card/80 transition-colors"
      onClick={handleWidgetClick}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Now Playing</h3>
        <Volume2 className="w-5 h-5 text-accent" />
      </div>

      <div className="flex items-center space-x-4 mb-4">
        {/* Album Art */}
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted animate-glow-pulse">
          <img 
            src={currentSong.albumArt} 
            alt={currentSong.album}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Song Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-foreground truncate">
            {currentSong.title}
          </h4>
          <p className="text-sm text-muted-foreground truncate">
            {currentSong.artist}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {currentSong.album}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-accent transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{formatTime(currentSong.currentTime)}</span>
          <span>{formatTime(currentSong.duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center space-x-4">
        <button 
          onClick={(e) => handleControlClick(e, previousSong)}
          className="w-8 h-8 rounded-full bg-secondary hover:bg-accent/20 flex items-center justify-center transition-colors"
        >
          <SkipBack className="w-4 h-4 text-muted-foreground" />
        </button>
        
        <button 
          onClick={handlePlayPause}
          className="w-10 h-10 rounded-full bg-accent hover:bg-accent/90 flex items-center justify-center transition-all hover:scale-110"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 text-accent-foreground" />
          ) : (
            <Play className="w-5 h-5 text-accent-foreground ml-0.5" />
          )}
        </button>
        
        <button 
          onClick={(e) => handleControlClick(e, nextSong)}
          className="w-8 h-8 rounded-full bg-secondary hover:bg-accent/20 flex items-center justify-center transition-colors"
        >
          <SkipForward className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};

export default MusicWidget;