import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';

interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumArt: string;
  duration: number;
  currentTime: number;
  previewUrl?: string;
}

interface MusicContextType {
  isPlaying: boolean;
  currentSong: Song;
  playlist: Song[];
  setIsPlaying: (playing: boolean) => void;
  setCurrentSong: (song: Song) => void;
  nextSong: () => void;
  previousSong: () => void;
  playPause: () => void;
  updateCurrentTime: (time: number) => void;
  audioRef: React.RefObject<HTMLAudioElement>;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

const defaultPlaylist: Song[] = [
  {
    id: "1",
    title: "Midnight Drive",
    artist: "Electric Dreams",
    album: "Neon Nights",
    albumArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
    duration: 240,
    currentTime: 0,
    previewUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
  },
  {
    id: "2",
    title: "Highway Dreams",
    artist: "Road Warriors",
    album: "Open Road",
    albumArt: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop",
    duration: 195,
    currentTime: 0,
    previewUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
  },
  {
    id: "3",
    title: "City Lights",
    artist: "Urban Vibes",
    album: "Metropolitan",
    albumArt: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop",
    duration: 210,
    currentTime: 0,
    previewUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
  },
  {
    id: "4",
    title: "Sunset Boulevard",
    artist: "Golden Hour",
    album: "Twilight",
    albumArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
    duration: 225,
    currentTime: 0,
    previewUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
  },
  {
    id: "5",
    title: "Ocean Waves",
    artist: "Coastal Breeze",
    album: "Seaside",
    albumArt: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop",
    duration: 180,
    currentTime: 0,
    previewUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
  }
];

export const MusicProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [playlist] = useState<Song[]>(defaultPlaylist);
  const [currentSong, setCurrentSong] = useState<Song>(defaultPlaylist[0]);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Handle audio time updates
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      updateCurrentTime(Math.floor(audio.currentTime));
    };

    const handleEnded = () => {
      setIsPlaying(false);
      updateCurrentTime(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Update audio source when current song changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.src = currentSong.previewUrl || '';
    audio.load();
    updateCurrentTime(0);
    
    // Auto-play the new song if it has a preview URL
    if (currentSong.previewUrl) {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch(error => {
        console.error('Auto-play failed:', error);
        setIsPlaying(false);
      });
    }
  }, [currentSong.id]);

  const nextSong = () => {
    const nextIndex = (currentSongIndex + 1) % playlist.length;
    setCurrentSongIndex(nextIndex);
    setCurrentSong({ ...playlist[nextIndex], currentTime: 0 });
  };

  const previousSong = () => {
    const prevIndex = currentSongIndex === 0 ? playlist.length - 1 : currentSongIndex - 1;
    setCurrentSongIndex(prevIndex);
    setCurrentSong({ ...playlist[prevIndex], currentTime: 0 });
  };

  const playPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(error => {
        console.error('Audio playback error:', error);
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }
  };

  const updateCurrentTime = (time: number) => {
    setCurrentSong(prev => ({ ...prev, currentTime: time }));
  };

  const setCurrentSongById = (song: Song) => {
    const index = playlist.findIndex(s => s.id === song.id);
    if (index !== -1) {
      setCurrentSongIndex(index);
      setCurrentSong({ ...song, currentTime: 0 });
    } else {
      // If song is not in playlist, just set it directly (for search results)
      setCurrentSong({ ...song, currentTime: 0 });
    }
  };

  const value: MusicContextType = {
    isPlaying,
    currentSong,
    playlist,
    setIsPlaying,
    setCurrentSong: setCurrentSongById,
    nextSong,
    previousSong,
    playPause,
    updateCurrentTime,
    audioRef
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
      {/* Global audio element */}
      <audio ref={audioRef} style={{ display: 'none' }} />
    </MusicContext.Provider>
  );
};

export const useMusic = (): MusicContextType => {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};
