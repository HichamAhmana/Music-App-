'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Play, 
  Pause, 
  Heart,
  Share2,
  Download,
  MoreHorizontal,
  Clock,
  User,
  Music,
  Shuffle,
  Disc3,
  Star,
  Award,
  Globe,
  ExternalLink,
  Grid,
  List,
  ArrowLeft,
  TrendingUp,
  MessageCircle
} from 'lucide-react';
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
  };
  album?: {
    id: number;
    title: string;
    release_date: string;
    total_tracks: number;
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

interface Album {
  id: number;
  title: string;
  artist: {
    id: number;
    name: string;
    bio?: string;
    profile_picture?: string;
    verified: boolean;
    followers_count: number;
  };
  cover_image?: string;
  release_date: string;
  genre?: {
    id: number;
    name: string;
  };
  description?: string;
  total_tracks: number;
  duration: number;
  duration_formatted: string;
  songs: Song[];
  created_at: string;
  updated_at: string;
}

const AlbumDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const [album, setAlbum] = useState<Album | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<number | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [sortBy, setSortBy] = useState('track');
  const [activeTab, setActiveTab] = useState('tracks');
  const [audioError, setAudioError] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!id) return;
    
    setIsLoading(true);
    fetch(`http://localhost:8000/api/albums/${id}/`)
      .then(res => {
        if (!res.ok) throw new Error('Album not found');
        return res.json();
      })
      .then(data => {
        console.log('Album data received:', data);
        console.log('Album songs:', data.songs);
        setAlbum(data);
        setIsLoading(false);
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
      const realDuration = audio.duration;
      console.log('Audio loaded, duration:', realDuration, 'audio element:', audio);
      // setDuration(realDuration); // Removed unused variable
    };

    const handleTimeUpdate = () => {
      // setCurrentTime(audio.currentTime); // Removed unused variable
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAudioError(null);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      // setCurrentTime(0); // Removed unused variable
      // Auto-play next track
      if (album?.songs && currentTrack) {
        const currentIndex = album.songs.findIndex(song => song.id === currentTrack);
        if (currentIndex < album.songs.length - 1) {
          const nextSong = album.songs[currentIndex + 1];
          playSong(nextSong.id);
        }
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
  }, [album, currentTrack]);

  const playSong = (songId: number) => {
    if (!album?.songs) return;
    
    const song = album.songs.find(s => s.id === songId);
    if (!song || !song.audio_file) return;

    const audio = audioRef.current;
    if (!audio) return;

    if (currentTrack === songId && isPlaying) {
      // Pause current song
      audio.pause();
    } else {
      // Play new song
      audio.src = song.audio_file;
      audio.volume = 0.7; // setVolume(0.7); // Removed unused variable
      audio.play().catch(err => {
        console.error('Playback failed:', err);
        setAudioError('Failed to play audio: ' + err.message);
      });
      setCurrentTrack(songId);
    }
  };

  const togglePlay = (trackId: number | null = null) => {
    if (trackId) {
      playSong(trackId);
    } else {
      // Play/pause current track
      const audio = audioRef.current;
      if (audio) {
        if (isPlaying) {
          audio.pause();
        } else {
          audio.play().catch(err => {
            console.error('Playback failed:', err);
            setAudioError('Failed to play audio: ' + err.message);
          });
        }
      }
    }
  };

  const toggleLike = () => setIsLiked(!isLiked);
  const toggleFollow = () => setIsFollowing(!isFollowing);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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

  const getTotalPlays = () => {
    if (!album?.songs) return 0;
    return album.songs.reduce((sum, track) => sum + (track.play_count || 0), 0);
  };

  const getTotalLikes = () => {
    if (!album?.songs) return 0;
    return album.songs.reduce((sum, track) => sum + (track.likes_count || 0), 0);
  };

  const getTotalDuration = () => {
    if (!album?.songs) return 0;
    return album.songs.reduce((sum, track) => sum + (track.duration || 0), 0);
  };

  const getAverageRating = () => 4.7; // Mock rating

  const sortedTracks = album?.songs ? [...album.songs].sort((a, b) => {
    switch (sortBy) {
      case 'plays':
        return (b.play_count || 0) - (a.play_count || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'duration':
        return (b.duration || 0) - (a.duration || 0);
      default:
        return (a.track_number || 0) - (b.track_number || 0);
    }
  }) : [];

  if (isLoading) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p>Loading album...</p>
      </div>
    </div>
  );

  if (error || !album) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-500 mb-4">{error || 'Album not found'}</p>
        <button 
          onClick={() => router.back()}
          className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Go Back
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hidden Audio Element */}
      <audio ref={audioRef} preload="metadata" />
      
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-black/80" />
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        {/* Header */}
        <button
          onClick={() => router.back()}
          className="absolute top-4 left-4 z-50 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-full p-2 shadow-lg border border-gray-700 transition-all"
          aria-label="Back"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        {/* Hero Section */}
        <div className="relative">
          {/* Background Album Art Blur */}
          <div className="absolute inset-0 overflow-hidden">
            <div 
              className="w-full h-full bg-cover bg-center filter blur-3xl opacity-20 scale-110"
              style={{ backgroundImage: `url(${album.cover_image || ''})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black" />
          </div>

          <div className="relative container mx-auto px-6 pt-20 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Album Cover */}
              <div className="lg:col-span-4">
                <div className="relative group">
                  <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
                    {album.cover_image ? (
                      <img src={album.cover_image} alt="Album Cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center relative">
                        <Disc3 className="w-32 h-32 text-white/50" />
                        
                        {/* Vinyl record effect */}
                        <div className="absolute inset-8 border-2 border-white/20 rounded-full">
                          <div className="absolute inset-8 border border-white/10 rounded-full">
                            <div className="absolute inset-12 bg-black/30 rounded-full flex items-center justify-center">
                              <div className="w-4 h-4 bg-white/50 rounded-full" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                    <button
                      onClick={() => togglePlay()}
                      className="bg-white text-black p-6 rounded-full hover:scale-110 transition-transform shadow-xl"
                    >
                      {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Album Info */}
              <div className="lg:col-span-8">
                <div className="space-y-4">
                  {/* Album Type */}
                  <div className="flex items-center space-x-2 text-sm text-gray-300">
                    <Disc3 className="w-4 h-4" />
                    <span>ALBUM</span>
                    <span>•</span>
                    <Globe className="w-4 h-4" />
                    <span>PUBLIC</span>
                  </div>

                  {/* Title */}
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
                    {album.title}
                  </h1>

                  {/* Artist Info */}
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                      {typeof album.artist === 'object' && album.artist?.profile_picture ? (
                        <img src={album.artist.profile_picture} alt="Artist Cover" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-white/50" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {typeof album.artist === 'object' && album.artist?.id ? (
                        <Link href={`/Artist/${album.artist.id}`}>
                          <span className="text-xl font-semibold hover:underline cursor-pointer">{album.artist.name}</span>
                        </Link>
                      ) : (
                        <span className="text-xl font-semibold">{typeof album.artist === 'string' ? album.artist : album.artist?.name || 'Unknown Artist'}</span>
                      )}
                      {typeof album.artist === 'object' && album.artist?.verified && (
                        <div className="bg-blue-500 p-1 rounded-full">
                          <Award className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{formatDate(album.release_date).split(' ').pop()}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{album.total_tracks} songs</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{formatDuration(getTotalDuration())}</span>
                    {album.genre && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-300">{album.genre.name}</span>
                      </>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center space-x-6 text-sm text-gray-300">
                    <div className="flex items-center space-x-1">
                      <Play className="w-4 h-4" />
                      <span>{formatNumber(getTotalPlays())} plays</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{formatNumber(getTotalLikes())} likes</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4" />
                      <span>{getAverageRating()}/5.0</span>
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
                      onClick={() => togglePlay()}
                      className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform flex items-center space-x-2 shadow-lg"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      onClick={() => album.songs && album.songs.length > 0 && playSong(album.songs[0].id)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-full font-semibold transition-all flex items-center space-x-2"
                    >
                      <Shuffle className="w-5 h-5" />
                      <span>Shuffle</span>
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

        {/* Content Area */}
        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              {/* Tabs */}
              <div className="border-b border-gray-700">
                <div className="flex space-x-8">
                  {[
                    { id: 'tracks', label: 'Tracks' },
                    { id: 'credits', label: 'Credits' },
                    { id: 'reviews', label: 'Reviews' }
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

              {activeTab === 'tracks' && (
                <>
                  {/* Track Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-400 text-sm">Sort by:</span>
                        <select 
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          className="bg-black/40 border border-gray-600 rounded-lg px-3 py-1 text-white text-sm focus:border-blue-500 focus:outline-none"
                        >
                          <option value="track">Track Number</option>
                          <option value="title">Title</option>
                          <option value="plays">Most Played</option>
                          <option value="duration">Duration</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded transition-colors ${
                          viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <List className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded transition-colors ${
                          viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <Grid className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Popular Tracks Highlight */}
                  {album.songs && album.songs.length > 0 && (
                    <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-blue-500/30">
                      <div className="flex items-center space-x-3 mb-4">
                        <TrendingUp className="w-6 h-6 text-blue-400" />
                        <h3 className="text-xl font-semibold">Popular Tracks</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {album.songs
                          .sort((a, b) => (b.play_count || 0) - (a.play_count || 0))
                          .slice(0, 4)
                          .map((track) => (
                          <div key={track.id} className="flex items-center space-x-3 p-3 bg-black/20 rounded-lg hover:bg-black/40 transition-all cursor-pointer group">
                            <button
                              onClick={() => playSong(track.id)}
                              className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                            >
                              {currentTrack === track.id && isPlaying ? (
                                <Pause className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4 ml-0.5" />
                              )}
                            </button>
                            <div className="flex-1">
                              <h4 className="font-medium text-white group-hover:text-blue-400 transition-colors">
                                {track.title}
                              </h4>
                              <p className="text-sm text-gray-400">{formatNumber(track.play_count || 0)} plays</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-400">{track.duration_formatted || formatDuration(track.duration)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tracks List */}
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-white/10">
                      <div className="grid grid-cols-12 gap-4 text-sm text-gray-400 font-medium">
                        <div className="col-span-1">#</div>
                        <div className="col-span-5">TITLE</div>
                        <div className="col-span-2">PLAYS</div>
                        <div className="col-span-2">LIKES</div>
                        <div className="col-span-1"><Clock className="w-4 h-4" /></div>
                        <div className="col-span-1"></div>
                      </div>
                    </div>

                    {/* Track List */}
                    <div className="divide-y divide-white/5">
                      {sortedTracks.map((track, index) => (
                        <div 
                          key={track.id} 
                          className={`px-6 py-3 hover:bg-white/5 transition-all group cursor-pointer ${
                            currentTrack === track.id ? 'bg-blue-500/20' : ''
                          }`}
                          onClick={() => playSong(track.id)}
                        >
                          <div className="grid grid-cols-12 gap-4 items-center">
                            {/* Track Number / Play Button */}
                            <div className="col-span-1">
                              <div className="relative">
                                <span className={`text-gray-400 ${currentTrack === track.id ? 'hidden' : ''}`}>
                                  {track.track_number || index + 1}
                                </span>
                                <button className={`text-white transition-all ${currentTrack === track.id ? 'block' : 'hidden'}`}>
                                  {currentTrack === track.id && isPlaying ? (
                                    <Pause className="w-4 h-4" />
                                  ) : (
                                    <Play className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Title */}
                            <div className="col-span-5">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-800 rounded flex items-center justify-center">
                                  {track.cover_image ? (
                                    <img src={track.cover_image} alt="Track Cover" className="w-full h-full object-cover rounded" />
                                  ) : (
                                    <Music className="w-5 h-5" />
                                  )}
                                </div>
                                <div>
                                  <h4 className={`font-medium transition-colors ${
                                    currentTrack === track.id ? 'text-blue-400' : 'text-white group-hover:text-blue-400'
                                  }`}>
                                    {track.title}
                                  </h4>
                                  <div className="flex items-center space-x-2">
                                    {track.is_explicit && (
                                      <span className="bg-gray-600 text-xs px-1 rounded">E</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Plays */}
                            <div className="col-span-2">
                              <span className="text-gray-400">{formatNumber(track.play_count || 0)}</span>
                            </div>

                            {/* Likes */}
                            <div className="col-span-2">
                              <span className="text-gray-400">{formatNumber(track.likes_count || 0)}</span>
                            </div>

                            {/* Duration */}
                            <div className="col-span-1">
                              <span className="text-gray-400 text-sm">{track.duration_formatted || formatDuration(track.duration)}</span>
                            </div>

                            {/* Actions */}
                            <div className="col-span-1">
                              <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-1 text-gray-400 hover:text-white rounded">
                                  <Heart className="w-4 h-4" />
                                </button>
                                <button className="p-1 text-gray-400 hover:text-white rounded">
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'credits' && (
                <div className="space-y-6">
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-semibold mb-6">Album Credits</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-gray-400 text-sm">Artist</h4>
                          <p className="text-white font-medium">
                            {typeof album.artist === 'string' ? album.artist : album.artist?.name || 'Unknown'}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Producer</h4>
                          <p className="text-white font-medium">
                            {typeof album.artist === 'string' ? album.artist : album.artist?.name || 'Unknown'}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Release Date</h4>
                          <p className="text-white font-medium">{formatDate(album.release_date)}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-gray-400 text-sm">Genre</h4>
                          <p className="text-white font-medium">{album.genre?.name || 'Unknown'}</p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Total Tracks</h4>
                          <p className="text-white font-medium">{album.total_tracks}</p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Record Label</h4>
                          <p className="text-white font-medium">Independent</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-semibold">Album Reviews</h3>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Star className="w-5 h-5 text-yellow-400 fill-current" />
                          <span className="text-lg font-semibold">{getAverageRating()}</span>
                          <span className="text-gray-400">out of 5</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-center py-8 text-gray-400">
                      <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Reviews feature coming soon</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              {/* Album Description */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">About This Album</h3>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">
                  {album.description || 'No description available for this album.'}
                </p>
              </div>

              {/* Artist Info */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Artist</h3>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                    {typeof album.artist === 'object' && album.artist?.profile_picture ? (
                      <img src={album.artist.profile_picture} alt="Artist Cover" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-white/50" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      {album.artist?.id ? (
                        <Link href={`/Artist/${album.artist.id}`}>
                          <h4 className="font-semibold text-white hover:underline cursor-pointer">{album.artist.name}</h4>
                        </Link>
                      ) : (
                        <h4 className="font-semibold text-white">{album.artist.name}</h4>
                      )}
                      {typeof album.artist === 'object' && album.artist?.verified && (
                        <div className="bg-blue-500 p-1 rounded-full">
                          <Award className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <p className="text-gray-400 text-sm">
                      {formatNumber(typeof album.artist === 'object' ? album.artist?.followers_count || 0 : 0)} followers
                    </p>
                  </div>
                </div>
                <p className="text-gray-300 text-sm mb-4">
                  {typeof album.artist === 'object' ? album.artist?.bio || '' : ''}
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={toggleFollow}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                      isFollowing
                        ? 'bg-gray-600 text-white hover:bg-gray-700'
                        : 'bg-white text-black hover:bg-gray-200'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button className="p-2 border border-gray-600 rounded-lg text-gray-400 hover:text-white hover:border-white transition-all">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Album Stats */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Album Statistics</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Plays</span>
                    <span className="text-white font-medium">{formatNumber(getTotalPlays())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Release Date</span>
                    <span className="text-white font-medium">{formatDate(album.release_date)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Genre</span>
                    <span className="text-white font-medium">{album.genre?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tracks</span>
                    <span className="text-white font-medium">{album.total_tracks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Duration</span>
                    <span className="text-white font-medium">{formatDuration(getTotalDuration())}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlbumDetailPage; 