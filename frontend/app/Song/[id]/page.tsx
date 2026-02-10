"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Heart,
  Share2,
  Download,
  MoreHorizontal,
  User,
  Music,
  Disc3,
  Award,
  Activity,
  Globe,
  MessageCircle,
  FileAudio,
  Volume2,
  Radio,
  ThumbsUp,
  ArrowLeft
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import Link from "next/link";

interface Song {
  id: number;
  title: string;
  artist: string | {
    id: number;
    name: string;
    bio?: string;
    profile_picture?: string;
    verified: boolean;
    followers_count: number;
    user_id?: number; // Added for user follow check
  };
  album?: {
    id: number;
    title: string;
    release_date: string;
    total_tracks: number;
    cover_image?: string;
  };
  genre?: {
    id: number;
    name: string;
  };
  audio_file: string;
  cover_image?: string;
  duration: number;
  duration_formatted: string;
  file_size: number;
  file_size_mb?: number;
  streaming_quality: string;
  lyrics?: string | Array<{ time: number; text: string }>;
  track_number: number;
  play_count: number;
  likes_count: number;
  is_explicit: boolean;
  is_public: boolean;
  uploaded_by: {
    id: number;
    username: string;
    email: string;
  };
  created_at: string;
  updated_at: string;
  bpm?: number;
  key?: string;
  waveform?: number[];
  comments?: number;
  tags?: string[];
}

const SongDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const [song, setSong] = useState<Song | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [audioData, setAudioData] = useState(new Array(64).fill(0));
  const [activeTab, setActiveTab] = useState('overview');
  const [relatedSongs, setRelatedSongs] = useState<Song[]>([]);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [durationLoading, setDurationLoading] = useState(true);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Format time helper function
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setDurationLoading(true);
    fetch(`http://localhost:8000/api/songs/${id}/`)
      .then(res => {
        if (!res.ok) throw new Error('Song not found');
        return res.json();
      })
      .then(data => {
        setSong(data);
        setIsLoading(false);
        
        // Initialize audio element with the song URL
        if (data.audio_file && audioRef.current) {
          const audioUrl = data.audio_file; // Use the full URL from the API
          console.log('Song data:', data);
          console.log('Audio file URL from API:', data.audio_file);
          console.log('Using audio URL:', audioUrl);
          
          // Test if the audio file is accessible
          fetch(audioUrl, { method: 'HEAD' })
            .then(response => {
              console.log('Audio file accessible:', response.ok);
              if (response.ok) {
                audioRef.current!.src = audioUrl;
                audioRef.current!.load();
                console.log('Audio element loaded with URL:', audioUrl);
              } else {
                console.error('Audio file not accessible:', response.status);
                setDurationLoading(false);
              }
            })
            .catch(err => {
              console.error('Failed to check audio file:', err);
              setDurationLoading(false);
            });
          
          // Set timeout for duration loading
          setTimeout(() => {
            setDurationLoading(false);
          }, 5000); // 5 second timeout
        } else {
          console.warn('No audio file found for song:', data);
          setDurationLoading(false);
        }
        
        // Fetch related songs by the same artist
        if (data.artist && typeof data.artist === 'object' && data.artist.id) {
          fetch(`http://localhost:8000/api/songs/?artist=${data.artist.id}`)
            .then(res => res.json())
            .then(artistSongs => {
              // Exclude the current song from the list
              const filtered = (artistSongs.results || artistSongs).filter((s: Song) => s.id !== data.id);
              setRelatedSongs(filtered);
            });
        }
      })
      .catch(err => {
        setError(err.message);
        setIsLoading(false);
        setDurationLoading(false);
      });
  }, [id]);

  // Add this effect after song is loaded to check if the user is following the artist
  useEffect(() => {
    async function checkFollowing() {
      if (!song || !song.artist || typeof song.artist !== 'object' || !song.artist.user_id) return;
      const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
      if (!token) return;
      try {
        // Get current user id
        const userRes = await fetch('http://localhost:8000/api/users/me/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!userRes.ok) return;
        const userData = await userRes.json();
        // Check if following
        const followRes = await fetch(`http://localhost:8000/api/userfollows/?follower=${userData.id}&following=${song.artist.user_id}`,
          { headers: { Authorization: `Bearer ${token}` } });
        if (!followRes.ok) { setIsFollowing(false); return; }
        const followData = await followRes.json();
        setIsFollowing(Array.isArray(followData.results ? followData.results : followData) && (followData.results || followData).length > 0);
      } catch {
        setIsFollowing(false);
      }
    }
    checkFollowing();
  }, [song]);

  // Audio event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      const realDuration = audio.duration;
      console.log('Audio loaded, duration:', realDuration, 'audio element:', audio);
      setDuration(realDuration);
      setDurationLoading(false);
      
      // Update the song data with the real duration
      if (song && realDuration > 0) {
        setSong(prev => prev ? {
          ...prev,
          duration: realDuration,
          duration_formatted: formatTime(realDuration)
        } : null);
        
        // Update duration in backend if it's different from stored duration
        if (Math.abs(realDuration - song.duration) > 1) {
          fetch(`http://localhost:8000/api/songs/${song.id}/update_metadata/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ duration: realDuration }),
          }).then(response => {
            if (response.ok) {
              console.log('Duration updated in backend');
            }
          }).catch(err => {
            console.error('Failed to update duration in backend:', err);
          });
        }
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      // Generate audio visualization data based on current time
      const newAudioData = Array.from({ length: 64 }, () => Math.random() * 100);
      setAudioData(newAudioData);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAudioError(null);
      
      // Record play count
      if (song && song.id) {
        fetch(`http://localhost:8000/api/songs/${song.id}/play/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        }).catch(err => {
          console.error('Failed to record play count:', err);
        });
      }
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleError = (e: Event) => {
      console.error('Audio error:', e);
      setAudioError('Failed to load audio file');
      setIsPlaying(false);
      setDurationLoading(false);
    };

    // Add event listeners
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    // Cleanup
    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [song]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !song?.audio_file) {
      setAudioError('No audio file found');
      return;
    }

    // Always set src and load before playing
    if (audio.src !== song.audio_file) {
      audio.src = song.audio_file;
      audio.load();
    }

    setAudioError(null);

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(err => {
        console.error('Playback failed:', err);
        setAudioError('Failed to play audio: ' + err.message);
      });
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const seekTime = (clickX / width) * audio.duration;
    audio.currentTime = seekTime;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const toggleLike = async () => {
    if (!song || !song.id) return;
    
    try {
      const response = await fetch(`http://localhost:8000/api/songs/${song.id}/like/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setIsLiked(data.liked);
        // Update the song data with new like count
        setSong((prev: Song | null) => prev ? { ...prev, likes_count: data.likes_count } : null);
      }
    } catch (err) {
      console.error('Failed to like song:', err);
    }
  };
  const toggleFollow = () => setIsFollowing(!isFollowing);

  // Format number with K/M suffix
  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getProgress = () => duration > 0 ? (currentTime / duration) * 100 : 0;

  // Only return after all hooks are called
  if (isLoading) return <div className="text-white p-8">Loading song...</div>;
  if (error || !song) return <div className="text-red-500 p-8">{error || 'Song not found.'}</div>;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hidden Audio Element */}
      <audio ref={audioRef} preload="metadata" />
      
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-black/80" />
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <div className="relative">
          {/* Background Album Art Blur */}
          <div className="absolute inset-0 overflow-hidden">
            <div 
              className="w-full h-full bg-cover bg-center filter blur-3xl opacity-20 scale-110"
              style={{ backgroundImage: `url(${song.cover_image || song.album?.cover_image || ''})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black" />
          </div>

          <div className="relative container mx-auto px-6 pt-20 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Album Art */}
              <div className="lg:col-span-4">
                <div className="relative group">
                  <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
                    {song.cover_image ? (
                      <img src={song.cover_image} alt="Song Cover" className="w-full h-full object-cover" />
                    ) : song.album?.cover_image ? (
                      <img src={song.album.cover_image} alt="Album Cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                        <Music className="w-24 h-24 text-white/50" />
                      </div>
                    )}
                  </div>
                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                    <button
                      onClick={togglePlay}
                      className="bg-white text-black p-6 rounded-full hover:scale-110 transition-transform shadow-xl"
                    >
                      {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Song Info */}
              <div className="lg:col-span-8">
                <div className="space-y-4">
                  {/* Song Type */}
                  <div className="flex items-center space-x-2 text-sm text-gray-300">
                    <Music className="w-4 h-4" />
                    <span>SONG</span>
                    {song.is_public && (
                      <>
                        <span>•</span>
                        <Globe className="w-4 h-4" />
                        <span>PUBLIC</span>
                      </>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
                    {song.title}
                  </h1>

                  {/* Artist Info */}
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                      {typeof song.artist === 'object' && song.artist?.profile_picture ? (
                        <img src={song.artist.profile_picture} alt="Artist Cover" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-white/50" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {typeof song.artist === 'object' && song.artist?.id ? (
                        <Link href={`/Artist/${song.artist.id}`}>
                          <span className="text-xl font-semibold hover:underline cursor-pointer">{song.artist.name}</span>
                        </Link>
                      ) : (
                        <span className="text-xl font-semibold">{typeof song.artist === 'string' ? song.artist : song.artist?.name || 'Unknown Artist'}</span>
                      )}
                      {typeof song.artist === 'object' && song.artist?.verified && (
                        <div className="bg-blue-500 p-1 rounded-full">
                          <Award className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">
                      {song.album?.release_date?.split('-')[0] || song.created_at?.split('-')[0] || 'Unknown Year'}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">
                      {durationLoading ? (
                        <span className="animate-pulse">Loading...</span>
                      ) : (
                        duration > 0 ? formatTime(duration) : (song.duration_formatted || formatTime(song.duration) || '0:00')
                      )}
                    </span>
                    {song.genre && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-300">{song.genre.name}</span>
                      </>
                    )}
                    {song.streaming_quality && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-300 capitalize">{song.streaming_quality}</span>
                      </>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center space-x-6 text-sm text-gray-300">
                    <div className="flex items-center space-x-1">
                      <Play className="w-4 h-4" />
                      <span>{formatNumber(song.play_count || 0)} plays</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{formatNumber(song.likes_count || 0)} likes</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>{formatNumber(song.comments || 0)} comments</span>
                    </div>
                    {song.file_size_mb && (
                      <div className="flex items-center space-x-1">
                        <FileAudio className="w-4 h-4" />
                        <span>{song.file_size_mb} MB</span>
                      </div>
                    )}
                  </div>

                  {/* Audio Error Display */}
                  {audioError && (
                    <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-300">
                      <p className="text-sm">{audioError}</p>
                      <p className="text-xs mt-1">Make sure the audio file exists and is accessible.</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-4 pt-4">
                    <button
                      onClick={togglePlay}
                      disabled={!song.audio_file}
                      className={`px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform flex items-center space-x-2 shadow-lg ${
                        song.audio_file 
                          ? 'bg-white text-black' 
                          : 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      }`}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      onClick={toggleLike}
                      className={`p-3 rounded-full border-2 transition-all ${
                        isLiked 
                          ? 'bg-red-500 border-red-500 text-white' 
                          : 'border-gray-500 text-gray-400 hover:border-white hover:text-white'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    </button>

                    <button className="p-3 rounded-full border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all">
                      <Share2 className="w-5 h-5" />
                    </button>

                    <button className="p-3 rounded-full border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all">
                      <Download className="w-5 h-5" />
                    </button>

                    <button className="p-3 rounded-full border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Now Playing Bar */}
              {song && (
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10 mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold flex items-center">
                      <Activity className="w-5 h-5 mr-2" />
                      Now Playing
                    </h3>
                    <div className="flex items-center space-x-2 text-sm text-green-400">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span>{isPlaying ? 'LIVE' : 'PAUSED'}</span>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>{formatTime(currentTime)}</span>
                      <span>{duration > 0 ? formatTime(duration) : (song.duration_formatted || formatTime(song.duration) || '0:00')}</span>
                    </div>
                    <div 
                      className="w-full h-2 bg-gray-700 rounded-full cursor-pointer relative"
                      onClick={handleSeek}
                      style={{ userSelect: 'none' }}
                    >
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all"
                        style={{ width: `${getProgress()}%` }}
                      />
                      {/* Draggable thumb */}
                      <div
                        className="absolute top-1/2 -translate-y-1/2"
                        style={{ left: `calc(${getProgress()}% - 8px)` }}
                      >
                        <div className="w-4 h-4 bg-white border-2 border-blue-500 rounded-full shadow transition-transform" />
                      </div>
                    </div>
                  </div>
                  {/* Waveform Visualizer */}
                  <div className="flex items-center justify-center space-x-1 h-8 mt-4">
                    {(song.waveform && Array.isArray(song.waveform) && song.waveform.length > 0)
                      ? song.waveform.map((value: number, index: number) => (
                          <div
                            key={index}
                            className="bg-gradient-to-t from-blue-500 to-purple-600 rounded-t transition-all duration-75"
                            style={{
                              height: `${Math.max(2, value * 0.3)}px`,
                              width: '2px',
                            }}
                          />
                        ))
                      : audioData.slice(0, 32).map((value, index) => (
                          <div
                            key={index}
                            className="bg-gradient-to-t from-blue-500 to-purple-600 rounded-t transition-all duration-75"
                            style={{
                              height: `${Math.max(2, value * 0.3)}px`,
                              width: '2px',
                            }}
                          />
                        ))}
                  </div>
                  {/* Play/Pause and Volume Controls */}
                  <div className="flex items-center justify-between mt-4">
                    <button
                      onClick={togglePlay}
                      disabled={!song.audio_file}
                      className={`px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform flex items-center space-x-2 shadow-lg ${
                        song.audio_file 
                          ? 'bg-white text-black' 
                          : 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      }`}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>
                    <div className="flex items-center space-x-2">
                      <Volume2 className="w-4 h-4 text-gray-400" />
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                        style={{
                          background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${volume * 100}%, #374151 ${volume * 100}%, #374151 100%)`
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div className="border-b border-gray-700">
                <div className="flex space-x-8">
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'lyrics', label: 'Lyrics' },
                    { id: 'credits', label: 'Credits' },
                    { id: 'comments', label: `Comments (${formatNumber(song.comments || 0)})` }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-3 px-1 border-b-2 transition-colors ${
                        activeTab === tab.id
                          ? 'border-white text-white'
                          : 'border-transparent text-gray-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="space-y-6">
                {activeTab === 'overview' && (
                  <>
                    {/* Song Details */}
                    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                      <h3 className="text-xl font-semibold mb-4">Song Details</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400">Genre</p>
                          <p className="text-white font-medium">{song.genre?.name || '-'}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">BPM</p>
                          <p className="text-white font-medium">{song.bpm || '-'}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Key</p>
                          <p className="text-white font-medium">{song.key || '-'}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Quality</p>
                          <p className="text-white font-medium">{song.streaming_quality || '-'}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">File Size</p>
                          <p className="text-white font-medium">{song.file_size_mb !== undefined ? `${song.file_size_mb} MB` : '-'}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Release Date</p>
                          <p className="text-white font-medium">
                            {formatDate(song.album?.release_date || song.created_at)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400">Duration</p>
                          <p className="text-white font-medium">
                            {duration > 0 ? formatTime(duration) : (song.duration_formatted || formatTime(song.duration) || '-')}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400">Track Number</p>
                          <p className="text-white font-medium">{song.track_number || '-'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Album Section */}
                    {song.album && (
                      <Link href={`/Album/${song.album.id}`} className="block group mt-6">
                        <div className="flex items-center bg-black/40 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:border-purple-500 transition-all shadow-lg">
                          <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                            {song.album.cover_image ? (
                              <img src={song.album.cover_image} alt="Album Cover" className="w-full h-full object-cover" />
                            ) : (
                              <Disc3 className="w-10 h-10 text-white/50" />
                            )}
                          </div>
                          <div className="ml-4 flex-1">
                            <div className="text-lg font-semibold text-white group-hover:text-purple-400 transition-colors">{song.album.title}</div>
                            <div className="text-gray-400 text-sm mt-1">Album • {formatDate(song.album.release_date)}</div>
                            <div className="text-gray-400 text-xs mt-1">{song.album.total_tracks} tracks</div>
                          </div>
                          <div className="ml-4">
                            <button className="px-4 py-2 rounded-full bg-purple-600 text-white font-semibold shadow hover:bg-purple-700 transition-colors">View Album</button>
                          </div>
                        </div>
                      </Link>
                    )}

                    {/* Tags */}
                    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                      <h3 className="text-xl font-semibold mb-4">Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {(song.tags || []).map((tag: string) => (
                          <span
                            key={tag}
                            className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-sm hover:bg-gray-600 cursor-pointer transition-colors"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Waveform */}
                    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <Radio className="w-5 h-5 mr-2" />
                        Audio Waveform
                      </h3>
                      <div className="h-24 flex items-end overflow-hidden w-full">
                        {(song.waveform && Array.isArray(song.waveform) && song.waveform.length > 0)
                          ? song.waveform.map((value: number, index: number) => (
                              <div
                                key={index}
                                className="bg-gradient-to-t from-purple-500 via-blue-500 to-cyan-400 rounded-full shadow-md transition-all duration-200 hover:opacity-90 hover:scale-y-110 cursor-pointer"
                                style={{
                                  height: `${Math.max(8, value * 0.35)}px`,
                                  width: `${100 / (song.waveform?.length ?? 1)}%`,
                                  minWidth: '1px',
                                  marginRight: '0.5px',
                                  opacity: 0.85,
                                }}
                              />
                            ))
                          : audioData.slice(0, 64).map((value, index, arr) => (
                              <div
                                key={index}
                                className="bg-gradient-to-t from-purple-500 via-blue-500 to-cyan-400 rounded-full shadow-md transition-all duration-200 hover:opacity-90 hover:scale-y-110 cursor-pointer"
                                style={{
                                  height: `${Math.max(8, value * 0.35)}px`,
                                  width: `${100 / arr.length}%`,
                                  minWidth: '1px',
                                  marginRight: '0.5px',
                                  opacity: 0.85,
                                }}
                              />
                            ))}
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'lyrics' && (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-semibold">Lyrics</h3>
                      <button className="text-blue-400 hover:text-blue-300 text-sm transition-colors">
                        View Synced Lyrics
                      </button>
                    </div>
                    <div className="space-y-4">
                      {Array.isArray(song.lyrics) ? (
                        song.lyrics.map((line: { time: number; text: string }) => {
                          let nextLineTime = duration;
                          if (Array.isArray(song.lyrics)) {
                            const idx = song.lyrics.findIndex((l: { time: number; text: string }) => l.time === line.time);
                            if (idx !== -1 && song.lyrics[idx + 1]) {
                              nextLineTime = song.lyrics[idx + 1].time;
                            }
                          }
                          return (
                            <div
                              key={line.time}
                              className={`p-3 rounded-lg transition-all cursor-pointer ${
                                isPlaying && currentTime >= line.time && currentTime < nextLineTime
                                  ? 'bg-blue-500/20 text-white scale-105'
                                  : 'text-gray-300 hover:text-white hover:bg-white/5'
                              }`}
                            >
                              <p className="text-lg leading-relaxed">{line.text}</p>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-gray-400">
                          {song.lyrics || 'No lyrics available'}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'credits' && (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-semibold mb-6">Credits</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Artist</span>
                        <span className="text-white">{typeof song.artist === 'string' ? song.artist : song.artist?.name || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Producer</span>
                        <span className="text-white">{typeof song.artist === 'string' ? song.artist : song.artist?.name || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Composer</span>
                        <span className="text-white">{typeof song.artist === 'string' ? song.artist : song.artist?.name || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Uploaded by</span>
                        <span className="text-white">{song.uploaded_by?.username || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Record Label</span>
                        <span className="text-white">Independent</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'comments' && (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-semibold mb-6">Comments ({formatNumber(song.comments || 0)})</h3>
                    <div className="space-y-4">
                      {/* Comment Input */}
                      <div className="flex space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <textarea
                            placeholder="Add a comment..."
                            className="w-full bg-black/40 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 resize-none focus:border-blue-500 focus:outline-none"
                            rows={3}
                          />
                          <div className="flex justify-end mt-2">
                            <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors">
                              Post
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Sample Comments */}
                      {[
                        { user: 'musicfan123', text: 'This track is absolutely incredible! The atmospheric elements are perfect.', time: '2 hours ago', likes: 24 },
                        { user: 'beatmaker_pro', text: 'Love the production quality on this one. Those synths are fire! 🔥', time: '5 hours ago', likes: 18 },
                        { user: 'ambientlover', text: 'Perfect for late night coding sessions. Keep up the amazing work!', time: '1 day ago', likes: 31 }
                      ].map((comment: { user: string; text: string; time: string; likes: number }) => (
                        <div key={comment.time} className="flex space-x-3 p-4 bg-black/20 rounded-lg">
                          <div className="w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-800 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-white">{comment.user}</span>
                              <span className="text-gray-400 text-sm">{comment.time}</span>
                            </div>
                            <p className="text-gray-300 mb-2">{comment.text}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-400">
                              <button className="flex items-center space-x-1 hover:text-white transition-colors">
                                <ThumbsUp className="w-4 h-4" />
                                <span>{comment.likes}</span>
                              </button>
                              <button className="hover:text-white transition-colors">Reply</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              {/* Artist Info */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Artist</h3>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                    {typeof song.artist === 'object' && song.artist?.profile_picture ? (
                      <img src={song.artist.profile_picture} alt="Artist Cover" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-white/50" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-white">
                        {typeof song.artist === 'string' ? song.artist : song.artist?.name || 'Unknown Artist'}
                      </h4>
                      {typeof song.artist === 'object' && song.artist?.verified && (
                        <div className="bg-blue-500 p-1 rounded-full">
                          <Award className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <p className="text-gray-400 text-sm">{formatNumber(typeof song.artist === 'object' ? song.artist?.followers_count || 0 : 0)} followers</p>
                  </div>
                </div>
                <p className="text-gray-300 text-sm mb-4">{typeof song.artist === 'object' ? song.artist?.bio || '' : ''}</p>
                <button
                  onClick={toggleFollow}
                  className={`w-full py-2 px-4 rounded-lg font-medium transition-all ${
                    isFollowing
                      ? 'bg-gray-600 text-white hover:bg-gray-700'
                      : 'bg-white text-black hover:bg-gray-200'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>

              {/* Album Info */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">From the Album</h3>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center overflow-hidden">
                    {song.album?.cover_image ? (
                      <img src={song.album.cover_image} alt="Album Cover" className="w-full h-full object-cover" />
                    ) : (
                      <Disc3 className="w-8 h-8 text-white/50" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">{song.album?.title || ''}</h4>
                    <p className="text-gray-400 text-sm">{song.album?.total_tracks || 0} tracks</p>
                  </div>
                </div>
                <button 
                  onClick={() => song.album?.id && router.push(`/Album/${song.album.id}`)}
                  disabled={!song.album?.id}
                  className={`w-full py-2 px-4 rounded-lg transition-colors ${
                    song.album?.id 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  View Album
                </button>
              </div>

              {/* Related Songs */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Related Songs</h3>
                <div className="space-y-3">
                  {relatedSongs.length > 0 ? relatedSongs.map((relatedSong: Song) => (
                    <div key={relatedSong.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors group">
                      <div className="w-12 h-12 bg-gradient-to-r from-gray-600 to-gray-800 rounded-lg flex items-center justify-center overflow-hidden">
                        {relatedSong.cover_image ? (
                          <img src={relatedSong.cover_image} alt="Song Cover" className="w-full h-full object-cover" />
                        ) : (
                          <Music className="w-6 h-6 text-white/50" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate group-hover:text-blue-400 transition-colors">
                          {relatedSong.title}
                        </h4>
                        {typeof relatedSong.artist === 'object' && relatedSong.artist?.id ? (
                          <Link href={`/Artist/${relatedSong.artist.id}`}>
                            <p className="text-gray-400 text-sm truncate hover:underline cursor-pointer">{relatedSong.artist.name}</p>
                          </Link>
                        ) : (
                          <p className="text-gray-400 text-sm truncate">{typeof relatedSong.artist === 'string' ? relatedSong.artist : relatedSong.artist?.name || 'Unknown Artist'}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-gray-400 text-sm">{relatedSong.duration_formatted || formatTime(relatedSong.duration)}</p>
                        <p className="text-gray-500 text-xs">{formatNumber(relatedSong.play_count)}</p>
                      </div>
                    </div>
                  )) : <span className="text-gray-400">No related songs found.</span>}
                </div>
                <button className="w-full mt-4 text-blue-400 hover:text-blue-300 text-sm transition-colors">
                  Show more
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
      <button
        onClick={() => router.back()}
        className="absolute top-4 left-4 z-50 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-full p-2 shadow-lg transition-all border border-gray-700"
        aria-label="Back"
      >
        <ArrowLeft className="w-6 h-6" />
      </button>
    </div>
  );
};

export default SongDetailPage; 
