"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Heart,
  Share2,
  Download,
  MoreHorizontal,
  Clock,
  User,
  Users,
  Music,
  Calendar,
  Volume2,
  Repeat,
  SkipBack,
  SkipForward,
  Award,
  Activity,
  List as ListIcon,
  Grid as GridIcon,
  Globe,
  Shuffle,
  ArrowLeft
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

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

interface PlaylistSongRelation {
  id: number;
  playlist: number;
  position: number;
  added_at: string;
  song: Song;
}

interface Playlist {
  id: number;
  title: string;
  description?: string;
  cover_image?: string;
  is_public: boolean;
  is_collaborative: boolean;
  created_by: {
    id: number;
    username: string;
    profile_picture?: string;
    verified: boolean;
    followers_count: number;
  };
  songs: PlaylistSongRelation[];
  total_duration: number;
  total_duration_formatted: string;
  followers_count: number;
  play_count: number;
  likes_count: number;
  created_at: string;
  updated_at: string;
  tags?: string[];
}

const PlaylistDetailPage = () => {
  const { id } = useParams();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [activeTab, setActiveTab] = useState('songs');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('order');
  const [isShuffled, setIsShuffled] = useState(false);
  const [isRepeating, setIsRepeating] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const router = useRouter();

  // Format time helper function
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Add a helper function to get the gradient color for the playlist cover, matching the homepage logic
  const getPlaylistColor = (playlist: Playlist) => {
    const colors = [
      'from-blue-500 to-cyan-500',
      'from-purple-500 to-pink-500',
      'from-orange-500 to-red-500',
      'from-green-500 to-emerald-500',
      'from-indigo-500 to-purple-500',
      'from-pink-500 to-rose-500',
      'from-yellow-500 to-orange-500',
      'from-teal-500 to-cyan-500'
    ];
    const index = playlist && playlist.id ? playlist.id % colors.length : 0;
    return colors[index];
  };

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    fetch(`http://localhost:8000/api/playlists/${id}/`)
      .then(res => {
        if (!res.ok) throw new Error('Playlist not found');
        return res.json();
      })
      .then(data => {
        setPlaylist(data);
        setIsLoading(false);
        
        // Initialize audio element with the first song if available
        if (data.songs && data.songs.length > 0 && audioRef.current) {
          const firstSong = data.songs[0];
          if (firstSong.song.audio_file) {
            audioRef.current.src = firstSong.song.audio_file;
            audioRef.current.load();
          }
        }
      })
      .catch(err => {
        setError(err.message);
        setIsLoading(false);
      });
  }, [id]);

  // Audio event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      // Generate audio visualization data
      // setAudioData(newAudioData); // This line was removed as per the edit hint
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAudioError(null);
      
      // Record play count for current song
      const currentSong = playlist?.songs[currentSongIndex];
      if (currentSong) {
        fetch(`http://localhost:8000/api/songs/${currentSong.song.id}/play/`, {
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
      if (isRepeating) {
        audio.currentTime = 0;
        audio.play();
      } else {
        playNext();
      }
    };

    const handleError = (e: Event) => {
      console.error('Audio error:', e);
      setAudioError('Failed to load audio file');
      setIsPlaying(false);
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
  }, [playlist, currentSongIndex, isRepeating]);

  const loadSong = (index: number) => {
    if (!playlist || !playlist.songs[index] || !audioRef.current) return;
    
    const song = playlist.songs[index];
    setCurrentSongIndex(index);
    audioRef.current.src = song.song.audio_file;
    audioRef.current.load();
    setCurrentTime(0);
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(err => {
        console.error('Playback failed:', err);
        setAudioError('Failed to play audio: ' + err.message);
      });
    }
  };

  const playNext = () => {
    if (!playlist || playlist.songs.length === 0) return;
    
    let nextIndex;
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * playlist.songs.length);
    } else {
      nextIndex = (currentSongIndex + 1) % playlist.songs.length;
    }
    
    loadSong(nextIndex);
    if (isPlaying) {
      setTimeout(() => audioRef.current?.play(), 100);
    }
  };

  const playPrevious = () => {
    if (!playlist || playlist.songs.length === 0) return;
    
    const prevIndex = currentSongIndex === 0 ? playlist.songs.length - 1 : currentSongIndex - 1;
    loadSong(prevIndex);
    if (isPlaying) {
      setTimeout(() => audioRef.current?.play(), 100);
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
    if (!playlist) return;
    
    try {
      const response = await fetch(`http://localhost:8000/api/playlists/${playlist.id}/like/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setIsLiked(data.liked);
        setPlaylist(prev => prev ? { ...prev, likes_count: data.likes_count } : null);
      }
    } catch (err) {
      console.error('Failed to like playlist:', err);
    }
  };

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

  const getCurrentSong = () => playlist?.songs[currentSongIndex];

  const filteredSongs = playlist?.songs.filter(song =>
    (song.song.title?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (((typeof song.song.artist === 'string' ? song.song.artist : song.song.artist?.name) || '').toLowerCase().includes(searchQuery.toLowerCase()))
  ) || [];

  const sortedSongs = [...filteredSongs].sort((a, b) => {
    switch (sortBy) {
      case 'title':
        return a.song.title.localeCompare(b.song.title);
      case 'artist': {
        const artistA = typeof a.song.artist === 'string' ? a.song.artist : a.song.artist?.name || '';
        const artistB = typeof b.song.artist === 'string' ? b.song.artist : b.song.artist?.name || '';
        return artistA.localeCompare(artistB);
      }
      case 'duration':
        return b.song.duration - a.song.duration;
      case 'plays':
        return b.song.play_count - a.song.play_count;
      default:
        return 0; // Keep original order
    }
  });

  if (!id) {
    return (
      <div className="text-red-500 text-lg p-8">Playlist ID is missing from the URL. Please navigate to a valid playlist.</div>
    );
  }
  if (error) {
    return (
      <div className="text-red-500 text-lg p-8">Failed to load playlist: {error}</div>
    );
  }
  if (isLoading) {
    return (
      <div className="text-yellow-300 text-lg p-8">Loading playlist...</div>
    );
  }
  if (!playlist) return <div className="text-red-500 p-8">{error || 'Playlist not found.'}</div>;

  console.log('playlist.songs:', playlist?.songs);
  console.log('sortedSongs:', sortedSongs);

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
          {/* Background Playlist Cover Blur */}
          <div className="absolute inset-0 overflow-hidden">
            <div 
              className="w-full h-full bg-cover bg-center filter blur-3xl opacity-20 scale-110"
              style={{ backgroundImage: `url(${playlist.cover_image || ''})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black" />
          </div>

          <div className="relative container mx-auto px-6 pt-20 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Playlist Cover */}
              <div className="lg:col-span-4">
                <div className="relative group">
                  <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
                    <div className={`w-full h-full bg-gradient-to-br ${getPlaylistColor(playlist)} flex items-center justify-center`}>
                      <Music className="w-24 h-24 text-white/50" />
                      </div>
                  </div>
                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                    <button
                      onClick={togglePlay}
                      disabled={!playlist.songs.length}
                      className={`p-6 rounded-full hover:scale-110 transition-transform shadow-xl ${
                        playlist.songs.length ? 'bg-white text-black' : 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      }`}
                    >
                      {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Playlist Info */}
              <div className="lg:col-span-8">
                <div className="space-y-4">
                  {/* Playlist Type */}
                  <div className="flex items-center space-x-2 text-sm text-gray-300">
                    <ListIcon className="w-4 h-4" />
                    <span>PLAYLIST</span>
                    {playlist.is_public && (
                      <>
                        <span>•</span>
                        <Globe className="w-4 h-4" />
                        <span>PUBLIC</span>
                      </>
                    )}
                    {playlist.is_collaborative && (
                      <>
                        <span>•</span>
                        <Users className="w-4 h-4" />
                        <span>COLLABORATIVE</span>
                      </>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
                    {playlist.title}
                  </h1>

                  {/* Description */}
                  {playlist.description && (
                    <p className="text-xl text-gray-300 max-w-3xl">
                      {playlist.description}
                    </p>
                  )}

                  {/* Creator Info */}
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                      {playlist.created_by?.profile_picture ? (
                        <img src={playlist.created_by.profile_picture} alt="Creator" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-white/50" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-semibold">{playlist.created_by?.username}</span>
                      {playlist.created_by?.verified && (
                        <div className="bg-blue-500 p-1 rounded-full">
                          <Award className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{playlist.songs.length} songs</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{playlist.total_duration_formatted}</span>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center space-x-6 text-sm text-gray-300">
                    <div className="flex items-center space-x-1">
                      <Play className="w-4 h-4" />
                      <span>{formatNumber(playlist.play_count || 0)} plays</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{formatNumber(playlist.likes_count || 0)} likes</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{formatNumber(playlist.followers_count || 0)} followers</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(playlist.created_at)}</span>
                    </div>
                  </div>

                  {/* Audio Error Display */}
                  {audioError && (
                    <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-300">
                      <p className="text-sm">{audioError}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-4 pt-4">
                    <button
                      onClick={togglePlay}
                      disabled={!playlist.songs.length}
                      className={`px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform flex items-center space-x-2 shadow-lg ${
                        playlist.songs.length 
                          ? 'bg-white text-black' 
                          : 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      }`}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      onClick={() => setIsShuffled(!isShuffled)}
                      className={`p-3 rounded-full border-2 transition-all ${
                        isShuffled 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : 'border-gray-500 text-gray-400 hover:border-white hover:text-white'
                      }`}
                    >
                      <Shuffle className="w-5 h-5" />
                    </button>

                    <button
                      onClick={toggleLike}
                      className={`p-3 rounded-full border-2 transition-all ${
                        isLiked 
                          ? 'bg-red-500 border-red-500 text-white' 
                          : 'border-gray-500 text-gray-400 hover:border-white hover:text-white'
                      }`}
                    >
                      <Heart className={`w-5 h-5${isLiked ? ' fill-current' : ''}`} />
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
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="absolute top-4 left-4 z-50 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-full p-2 shadow-lg border border-gray-700 transition-all"
            aria-label="Back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          {/* Now Playing Bar */}
          {isPlaying && getCurrentSong() && (
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10 mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Activity className="w-5 h-5 mr-2" />
                    Now Playing
                  </h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-800 rounded-lg flex items-center justify-center overflow-hidden">
                      {getCurrentSong()?.song.cover_image ? (
                        <img src={getCurrentSong()!.song.cover_image} alt="Song Cover" className="w-full h-full object-cover" />
                      ) : (
                        <Music className="w-5 h-5 text-white/50" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-white">{getCurrentSong()?.song.title}</p>
                      <p className="text-sm text-gray-400">
                        {(() => {
                          const artist = getCurrentSong()?.song.artist;
                          if (!artist) return '';
                          if (typeof artist === 'string') return artist;
                          return artist.name ?? '';
                        })()}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <button
                    onClick={playPrevious}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors"
                  >
                    <SkipBack className="w-5 h-5" />
                  </button>
                  <button
                    onClick={togglePlay}
                    className="bg-white text-black p-3 rounded-full hover:scale-110 transition-transform"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                  </button>
                  <button
                    onClick={playNext}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors"
                  >
                    <SkipForward className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setIsRepeating(!isRepeating)}
                    className={`p-2 rounded-full transition-colors ${
                      isRepeating ? 'text-green-400' : 'hover:bg-white/10'
                    }`}
                  >
                    <Repeat className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm text-gray-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
                <div 
                  className="w-full h-1 bg-gray-700 rounded-full cursor-pointer relative"
                  onClick={handleSeek}
                >
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all"
                    style={{ width: `${getProgress()}%` }}
                  />
                </div>
              </div>

              {/* Volume Control */}
              <div className="flex items-center justify-end mt-4">
                <div className="flex items-center space-x-2">
                  <Volume2 className="w-4 h-4 text-gray-400" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-20 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="border-b border-gray-700 mb-8">
            <div className="flex space-x-8">
              {[
                { id: 'songs', label: `Songs (${playlist.songs.length})` },
                { id: 'about', label: 'About' },
                { id: 'activity', label: 'Activity' }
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
          {activeTab === 'songs' && (
            <div className="grid gap-6">
              {/* Search and Sort */}
              <div className="flex justify-between items-center mb-6">
                <div className="flex-1 max-w-md">
                  <input
                    type="text"
                    placeholder="Search songs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <span>Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                  >
                    <option value="order">Default Order</option>
                    <option value="title">Title</option>
                    <option value="artist">Artist</option>
                    <option value="duration">Duration</option>
                    <option value="plays">Plays</option>
                  </select>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex justify-end mb-6">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-full mr-2 ${
                    viewMode === 'list'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }`}
                >
                  <ListIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-full ${
                    viewMode === 'grid'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }`}
                >
                  <GridIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Songs List/Grid */}
              {viewMode === 'list' ? (
                <div className="bg-gray-900 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                    {sortedSongs.map((item) => {
                      const song = item.song;
                      return (
                        <div
                          key={song.id}
                          className="bg-gray-800 rounded-lg p-4 flex items-center justify-between hover:bg-gray-700 transition-colors"
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center text-gray-400">
                              {song.track_number}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-white">{song.title}</p>
                              <p className="text-sm text-gray-400">
                                {(() => {
                                  const artist = typeof song.artist === 'string' ? song.artist : song.artist?.name || '';
                                  if (!artist) return '';
                                  if (typeof artist === 'string') return artist;
                                  return artist;
                                })()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-400">
                            <Clock className="w-4 h-4" />
                            <span>{song.duration_formatted}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sortedSongs.map((item) => {
                    const song = item.song;
                    return (
                      <div
                        key={song.id}
                        className="bg-gray-800 rounded-lg p-4 flex flex-col items-center justify-center text-center hover:bg-gray-700 transition-colors"
                      >
                        <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center mb-2">
                          {song.cover_image ? (
                            <img src={song.cover_image} alt="Song Cover" className="w-full h-full object-cover" />
                          ) : (
                            <Music className="w-8 h-8 text-gray-400" />
                          )}
                        </div>
                        <p className="font-medium text-white">{song.title}</p>
                        <p className="text-sm text-gray-400">
                          {(() => {
                            const artist = typeof song.artist === 'string' ? song.artist : song.artist?.name || '';
                            if (!artist) return '';
                            if (typeof artist === 'string') return artist;
                            return artist;
                          })()}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">About This Playlist</h2>
              <p className="text-lg text-gray-300">
                {playlist.description || 'No description available for this playlist.'}
              </p>
              <div className="flex items-center space-x-2 text-sm text-gray-300">
                <Calendar className="w-4 h-4" />
                <span>Created on: {formatDate(playlist.created_at)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-300">
                <Clock className="w-4 h-4" />
                <span>Updated on: {formatDate(playlist.updated_at)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-300">
                <User className="w-4 h-4" />
                <span>Created by: {playlist.created_by?.username}</span>
                {playlist.created_by?.verified && (
                  <Award className="w-3 h-3 text-blue-500" />
                )}
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-300">
                <Users className="w-4 h-4" />
                <span>Followers: {formatNumber(playlist.followers_count || 0)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-300">
                <Play className="w-4 h-4" />
                <span>Total Plays: {formatNumber(playlist.play_count || 0)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-300">
                <Heart className="w-4 h-4" />
                <span>Likes: {formatNumber(playlist.likes_count || 0)}</span>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Activity</h2>
              <p className="text-lg text-gray-300">
                This playlist has no activity yet. Be the first to like, comment, or share it!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaylistDetailPage; 