import { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Search, Shuffle, Repeat } from 'lucide-react';
import TopBar from '@/components/TopBar';
import Navigation from '@/components/Navigation';
import { useMusic } from '@/context/MusicContext';

interface SearchResult {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumArt: string;
  duration: number;
  currentTime: number;
  previewUrl?: string;
}

const MusicPage = () => {
  const { 
    isPlaying, 
    currentSong, 
    playlist, 
    playPause, 
    nextSong, 
    previousSong, 
    setCurrentSong,
    audioRef
  } = useMusic();
  
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Search for songs using iTunes API
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    // Add delay to avoid too many API calls
    const timeoutId = setTimeout(() => {
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&media=music&limit=20`)
        .then(res => res.json())
        .then(data => {
          if (data.results && data.results.length > 0) {
            const tracks = data.results.map((track: any) => ({
              id: track.trackId.toString(),
              title: track.trackName || "Unknown Title",
              artist: track.artistName || "Unknown Artist",
              album: track.collectionName || "Unknown Album",
              albumArt: track.artworkUrl100?.replace("100x100", "300x300") || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
              duration: Math.floor((track.trackTimeMillis || 180000) / 1000), // Convert to seconds
              currentTime: 0,
              previewUrl: track.previewUrl
            }));
            setSearchResults(tracks);
          } else {
            setSearchResults([]);
          }
          setLoading(false);
        })
        .catch((error) => {
          console.error('Search error:', error);
          setSearchResults([]);
          setLoading(false);
        });
    }, 500); // 500ms delay

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handlePlayPause = () => {
    playPause();
  };

  const handleSongSelect = (song: SearchResult) => {
    // Set the current song - this will trigger auto-play in the context
    setCurrentSong(song);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (currentSong.currentTime / currentSong.duration) * 100;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />
      <Navigation />

      <main className="pt-16 pl-20 p-6">
        <div className="max-w-6xl mx-auto animate-fade-in">
          {/* Search bar */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">Music</h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search songs, artists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-card/50 border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-accent outline-none transition-colors w-80"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-8">
            {/* Now Playing */}
            <div className="col-span-4">
              <div className="bg-card/40 backdrop-blur-lg p-6 rounded-xl border border-border mb-6">
                <h2 className="text-xl font-semibold mb-4">Now Playing</h2>

                <img
                  src={currentSong.albumArt}
                  alt={currentSong.title}
                  className="w-full aspect-square object-cover rounded-lg shadow-lg mb-4"
                />
                <h3 className="text-xl font-bold">{currentSong.title}</h3>
                <p className="text-accent">{currentSong.artist}</p>
                <p className="text-sm text-muted-foreground">{currentSong.album}</p>

                {/* Progress Bar */}
                <div className="mt-4 mb-4">
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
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

                <div className="flex items-center justify-center space-x-6 mt-6">
                  <button><Shuffle className="text-muted-foreground" /></button>
                  <button onClick={previousSong}><SkipBack /></button>
                  <button onClick={handlePlayPause} className="bg-accent p-4 rounded-full text-accent-foreground">
                    {isPlaying ? <Pause /> : <Play />}
                  </button>
                  <button onClick={nextSong}><SkipForward /></button>
                  <button><Repeat className="text-muted-foreground" /></button>
                </div>
              </div>
            </div>

            {/* Search Results / Playlist */}
            <div className="col-span-8">
              <div className="bg-card/40 backdrop-blur-lg p-6 rounded-xl border border-border">
                <h2 className="text-xl font-semibold mb-4">
                  {searchQuery ? 'Search Results' : 'Your Playlist'}
                </h2>
                
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-14 bg-muted animate-pulse rounded-lg"></div>
                    ))}
                  </div>
                ) : searchQuery ? (
                  // Show search results
                  <div className="space-y-3">
                    {searchResults.length > 0 ? (
                      searchResults.map((song) => (
                        <div
                          key={song.id}
                          onClick={() => handleSongSelect(song)}
                          className={`flex items-center space-x-4 p-3 rounded-lg cursor-pointer transition-all ${
                            song.id === currentSong.id ? 'bg-accent/20 border border-accent' : 'hover:bg-muted/60'
                          }`}
                        >
                          <img src={song.albumArt} alt={song.title} className="w-12 h-12 rounded-lg object-cover" />
                          <div className="flex-1">
                            <p className={`${song.id === currentSong.id ? 'text-accent' : 'text-foreground'}`}>{song.title}</p>
                            <p className="text-sm text-muted-foreground">{song.artist}</p>
                          </div>
                          <span className="text-muted-foreground">{formatTime(song.duration)}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-muted-foreground py-8">
                        No songs found. Try a different search term.
                      </div>
                    )}
                  </div>
                ) : (
                  // Show default playlist
                  <div className="space-y-3">
                    {playlist.map((song) => (
                      <div
                        key={song.id}
                        onClick={() => setCurrentSong(song)}
                        className={`flex items-center space-x-4 p-3 rounded-lg cursor-pointer transition-all ${
                          song.id === currentSong.id ? 'bg-accent/20 border border-accent' : 'hover:bg-muted/60'
                        }`}
                      >
                        <img src={song.albumArt} alt={song.title} className="w-12 h-12 rounded-lg object-cover" />
                        <div className="flex-1">
                          <p className={`${song.id === currentSong.id ? 'text-accent' : 'text-foreground'}`}>{song.title}</p>
                          <p className="text-sm text-muted-foreground">{song.artist}</p>
                        </div>
                        <span className="text-muted-foreground">{formatTime(song.duration)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MusicPage;
