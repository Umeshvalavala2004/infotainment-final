import { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Search, Shuffle, Repeat } from 'lucide-react';
import TopBar from '@/components/TopBar';
import Navigation from '@/components/Navigation';

const MusicPage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(0);
  const [playlist, setPlaylist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const audioRef = useRef(null);

  // Default fallback song
  const defaultPlaylist = [
    {
      id: "default-1",
      title: "Default Car Vibes",
      artist: "Unknown Artist",
      duration: "3:45",
      albumArt: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=facearea&w=300&h=300", // Example image URL
      previewUrl: "/default-song.mp3"  // Put this MP3 in public folder
    }
  ];

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setPlaylist(defaultPlaylist);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&media=music&limit=10`)
      .then(res => res.json())
      .then(data => {
        if (!data.results || data.results.length === 0) {
          setPlaylist(defaultPlaylist);
        } else {
          const tracks = data.results.map(track => ({
            id: track.trackId,
            title: track.trackName,
            artist: track.artistName,
            duration: `${Math.floor(track.trackTimeMillis / 60000)}:${String(Math.floor((track.trackTimeMillis % 60000) / 1000)).padStart(2, '0')}`,
            albumArt: track.artworkUrl100.replace("100x100", "300x300"),
            previewUrl: track.previewUrl
          }));
          setPlaylist(tracks);
        }
        setLoading(false);
      })
      .catch(() => {
        setPlaylist(defaultPlaylist);
        setLoading(false);
      });
  }, [searchQuery]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />
      <Navigation />

      <main className="pt-16 pl-20 p-6">
        <div className="max-w-6xl mx-auto animate-fade-in">
          {/* Search bar */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold glow-text">Music</h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search songs, artists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-card/50 border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-accent outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-8">
            {/* Now Playing */}
            <div className="col-span-4">
              <div className="bg-card/40 backdrop-blur-lg p-6 rounded-xl border border-border mb-6">
                <h2 className="text-xl font-semibold mb-4">Now Playing</h2>

                {loading ? (
                  <div className="h-60 bg-muted animate-pulse rounded-lg"></div>
                ) : (
                  <>
                    <img
                      src={playlist[currentSong]?.albumArt}
                      alt={playlist[currentSong]?.title}
                      className="w-full aspect-square object-cover rounded-lg shadow-lg mb-4"
                    />
                    <h3 className="text-xl font-bold">{playlist[currentSong]?.title}</h3>
                    <p className="text-accent">{playlist[currentSong]?.artist}</p>
                  </>
                )}

                <div className="flex items-center justify-center space-x-6 mt-6">
                  <button><Shuffle className="text-muted-foreground" /></button>
                  <button onClick={() => setCurrentSong(Math.max(0, currentSong - 1))}><SkipBack /></button>
                  <button onClick={handlePlayPause} className="bg-accent p-4 rounded-full text-accent-foreground">
                    {isPlaying ? <Pause /> : <Play />}
                  </button>
                  <button onClick={() => setCurrentSong(Math.min(playlist.length - 1, currentSong + 1))}><SkipForward /></button>
                  <button><Repeat className="text-muted-foreground" /></button>
                </div>

                {/* Hidden Audio Player */}
                {!loading && (
                  <audio
                    ref={audioRef}
                    src={playlist[currentSong]?.previewUrl}
                    onEnded={() => setIsPlaying(false)}
                  />
                )}
              </div>
            </div>

            {/* Playlist */}
            <div className="col-span-8">
              <div className="bg-card/40 backdrop-blur-lg p-6 rounded-xl border border-border">
                <h2 className="text-xl font-semibold mb-4">Playlist</h2>
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-14 bg-muted animate-pulse rounded-lg"></div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {playlist.map((song, index) => (
                      <div
                        key={song.id}
                        onClick={() => setCurrentSong(index)}
                        className={`flex items-center space-x-4 p-3 rounded-lg cursor-pointer transition-all ${
                          index === currentSong ? 'bg-accent/20 border border-accent' : 'hover:bg-muted/60'
                        }`}
                      >
                        <img src={song.albumArt} alt={song.title} className="w-12 h-12 rounded-lg" />
                        <div className="flex-1">
                          <p className={`${index === currentSong ? 'text-accent' : 'text-foreground'}`}>{song.title}</p>
                          <p className="text-sm text-muted-foreground">{song.artist}</p>
                        </div>
                        <span className="text-muted-foreground">{song.duration}</span>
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
