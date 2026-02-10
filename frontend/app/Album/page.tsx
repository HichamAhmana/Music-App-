'use client';
import React, { useState } from 'react';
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
  List,
  Grid,
  TrendingUp,
  Check
} from 'lucide-react';

const AlbumDetailPage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [sortBy, setSortBy] = useState('track');
  const [activeTab, setActiveTab] = useState('tracks');

  // Sample album data
  const album = {
    id: 'album1',
    title: 'Digital Horizons',
    artist: {
      id: 'artist1',
      name: 'Luna Echo',
      avatar: '/default-placeholder.png',
      verified: true,
      followers: 125000,
      bio: 'Electronic music producer & DJ from Tokyo, creating ambient soundscapes.'
    },
    cover: '/default-placeholder.png',
    releaseDate: '2024-01-15',
    genre: 'Electronic',
    totalTracks: 12,
    totalDuration: '42:18',
    totalDurationSeconds: 2538,
    label: 'Independent',
    producer: 'Luna Echo',
    isPublic: true,
    plays: 5678234,
    likes: 234567,
    shares: 12345,
    comments: 8924,
    description: 'A journey through digital soundscapes and electronic dreams. This album explores the intersection of technology and emotion, featuring ambient textures, driving beats, and ethereal melodies that transport listeners to otherworldly realms.',
    tags: ['Electronic', 'Ambient', 'Downtempo', 'Chill', 'Atmospheric', 'Synth'],
    credits: {
      producer: 'Luna Echo',
      mixing: 'Alex Chen',
      mastering: 'Digital Dreams Studio',
      artwork: 'Visual Noise Collective'
    },
    tracks: [
      { 
        id: '1', 
        number: 1, 
        title: 'Digital Dawn', 
        duration: '4:12', 
        durationSeconds: 252,
        plays: 892345, 
        likes: 45632,
        isExplicit: false,
        isPopular: true,
        peakPosition: 1
      },
      { 
        id: '2', 
        number: 2, 
        title: 'Midnight Dreams', 
        duration: '3:24', 
        durationSeconds: 204,
        plays: 1234567, 
        likes: 67890,
        isExplicit: false,
        isPopular: true,
        peakPosition: 3
      },
      { 
        id: '3', 
        number: 3, 
        title: 'Neon Pulse', 
        duration: '3:45', 
        durationSeconds: 225,
        plays: 567432, 
        likes: 34521,
        isExplicit: false,
        isPopular: false,
        peakPosition: 12
      },
      { 
        id: '4', 
        number: 4, 
        title: 'Cyber Symphony', 
        duration: '5:18', 
        durationSeconds: 318,
        plays: 432198, 
        likes: 28745,
        isExplicit: false,
        isPopular: false,
        peakPosition: 8
      },
      { 
        id: '5', 
        number: 5, 
        title: 'Electric Memories', 
        duration: '2:56', 
        durationSeconds: 176,
        plays: 345672, 
        likes: 19834,
        isExplicit: false,
        isPopular: false,
        peakPosition: 15
      },
      { 
        id: '6', 
        number: 6, 
        title: 'Virtual Escape', 
        duration: '4:33', 
        durationSeconds: 273,
        plays: 298765, 
        likes: 16789,
        isExplicit: false,
        isPopular: false,
        peakPosition: 22
      },
      { 
        id: '7', 
        number: 7, 
        title: 'Data Stream', 
        duration: '3:19', 
        durationSeconds: 199,
        plays: 234567, 
        likes: 14523,
        isExplicit: false,
        isPopular: false,
        peakPosition: 18
      },
      { 
        id: '8', 
        number: 8, 
        title: 'Neural Network', 
        duration: '4:07', 
        durationSeconds: 247,
        plays: 198765, 
        likes: 12456,
        isExplicit: false,
        isPopular: false,
        peakPosition: 25
      },
      { 
        id: '9', 
        number: 9, 
        title: 'Quantum Leap', 
        duration: '3:52', 
        durationSeconds: 232,
        plays: 167432, 
        likes: 10987,
        isExplicit: false,
        isPopular: false,
        peakPosition: 31
      },
      { 
        id: '10', 
        number: 10, 
        title: 'Binary Dreams', 
        duration: '4:28', 
        durationSeconds: 268,
        plays: 145623, 
        likes: 9876,
        isExplicit: false,
        isPopular: false,
        peakPosition: 28
      },
      { 
        id: '11', 
        number: 11, 
        title: 'System Override', 
        duration: '3:41', 
        durationSeconds: 221,
        plays: 123456, 
        likes: 8765,
        isExplicit: false,
        isPopular: false,
        peakPosition: 35
      },
      { 
        id: '12', 
        number: 12, 
        title: 'Digital Sunset', 
        duration: '5:03', 
        durationSeconds: 303,
        plays: 98765, 
        likes: 7654,
        isExplicit: false,
        isPopular: false,
        peakPosition: 24
      }
    ],
    relatedAlbums: [
      { id: 'album2', title: 'Synthetic Dreams', artist: 'Luna Echo', year: '2023', cover: '/default-placeholder.png' },
      { id: 'album3', title: 'Urban Pulse', artist: 'Street Vibe', year: '2024', cover: '/default-placeholder.png' },
      { id: 'album4', title: 'Ocean Waves', artist: 'Serene Sounds', year: '2023', cover: '/default-placeholder.png' }
    ]
  };

  const togglePlay = (trackId: string | null = null) => {
    if (trackId) {
      setCurrentTrack(trackId);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const toggleLike = () => setIsLiked(!isLiked);
  const toggleFollow = () => setIsFollowing(!isFollowing);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getPopularityColor = (position: number): string => {
    if (position <= 5) return 'text-green-400';
    if (position <= 15) return 'text-yellow-400';
    return 'text-gray-400';
  };

  const getTotalPlays = () => album.tracks.reduce((sum, track) => sum + track.plays, 0);
  const getAverageRating = () => 4.7; // Mock rating

  const sortedTracks = [...album.tracks].sort((a, b) => {
    switch (sortBy) {
      case 'plays':
        return b.plays - a.plays;
      case 'popularity':
        return a.peakPosition - b.peakPosition;
      case 'duration':
        return b.durationSeconds - a.durationSeconds;
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return a.number - b.number;
    }
  });

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Background */}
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
              style={{ backgroundImage: `url(${album.cover})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black" />
          </div>

          <div className="relative container mx-auto px-6 pt-20 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Album Cover */}
              <div className="lg:col-span-4">
                <div className="relative group">
                  <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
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
                    {album.isPublic && (
                      <>
                        <span>•</span>
                        <Globe className="w-4 h-4" />
                        <span>PUBLIC</span>
                      </>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
                    {album.title}
                  </h1>

                  {/* Artist Info */}
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-semibold hover:underline cursor-pointer">
                        {album.artist.name}
                      </span>
                      {album.artist.verified && (
                        <div className="bg-blue-500 p-1 rounded-full">
                          <Award className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{album.releaseDate.split('-')[0]}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{album.totalTracks} songs</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{album.totalDuration}</span>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center space-x-6 text-sm text-gray-300">
                    <div className="flex items-center space-x-1">
                      <Play className="w-4 h-4" />
                      <span>{formatNumber(getTotalPlays())} plays</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{formatNumber(album.likes)} likes</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4" />
                      <span>{getAverageRating()}/5.0</span>
                    </div>
                  </div>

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
                      onClick={() => togglePlay(album.tracks[0].id)}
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
                    { id: 'reviews', label: `Reviews (${formatNumber(album.comments)})` }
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
                          <option value="popularity">Popularity</option>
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
                  <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-blue-500/30">
                    <div className="flex items-center space-x-3 mb-4">
                      <TrendingUp className="w-6 h-6 text-blue-400" />
                      <h3 className="text-xl font-semibold">Popular Tracks</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {album.tracks.filter(track => track.isPopular).map((track) => (
                        <div key={track.id} className="flex items-center space-x-3 p-3 bg-black/20 rounded-lg hover:bg-black/40 transition-all cursor-pointer group">
                          <button
                            onClick={() => togglePlay(track.id)}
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
                            <p className="text-sm text-gray-400">{formatNumber(track.plays)} plays</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-400">{track.duration}</p>
                            <div className="flex items-center space-x-1">
                              <Star className="w-3 h-3 text-yellow-400" />
                              <span className="text-xs text-yellow-400">#{track.peakPosition}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tracks List */}
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-white/10">
                      <div className="grid grid-cols-12 gap-4 text-sm text-gray-400 font-medium">
                        <div className="col-span-1">#</div>
                        <div className="col-span-5">TITLE</div>
                        <div className="col-span-2">PLAYS</div>
                        <div className="col-span-2">RATING</div>
                        <div className="col-span-1"><Clock className="w-4 h-4" /></div>
                        <div className="col-span-1"></div>
                      </div>
                    </div>

                    {/* Track List */}
                    <div className="divide-y divide-white/5">
                      {sortedTracks.map((track) => (
                        <div 
                          key={track.id} 
                          className={`px-6 py-3 hover:bg-white/5 transition-all group cursor-pointer ${
                            currentTrack === track.id ? 'bg-blue-500/20' : ''
                          }`}
                          onClick={() => togglePlay(track.id)}
                        >
                          <div className="grid grid-cols-12 gap-4 items-center">
                            {/* Track Number / Play Button */}
                            <div className="col-span-1">
                              <div className="relative">
                                <span className={`text-gray-400 ${currentTrack === track.id ? 'hidden' : ''}`}>
                                  {track.number}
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
                                  <Music className="w-5 h-5" />
                                </div>
                                <div>
                                  <h4 className={`font-medium transition-colors ${
                                    currentTrack === track.id ? 'text-blue-400' : 'text-white group-hover:text-blue-400'
                                  }`}>
                                    {track.title}
                                  </h4>
                                  <div className="flex items-center space-x-2">
                                    {track.isPopular && (
                                      <TrendingUp className="w-3 h-3 text-green-400" />
                                    )}
                                    {track.isExplicit && (
                                      <span className="bg-gray-600 text-xs px-1 rounded">E</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Plays */}
                            <div className="col-span-2">
                              <span className="text-gray-400">{formatNumber(track.plays)}</span>
                            </div>

                            {/* Rating */}
                            <div className="col-span-2">
                              <div className="flex items-center space-x-1">
                                <Star className="w-4 h-4 text-yellow-400" />
                                <span className={`text-sm ${getPopularityColor(track.peakPosition)}`}>
                                  #{track.peakPosition}
                                </span>
                              </div>
                            </div>

                            {/* Duration */}
                            <div className="col-span-1">
                              <span className="text-gray-400 text-sm">{track.duration}</span>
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
                          <p className="text-white font-medium">{album.artist.name}</p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Producer</h4>
                          <p className="text-white font-medium">{album.credits.producer}</p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Mixing Engineer</h4>
                          <p className="text-white font-medium">{album.credits.mixing}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-gray-400 text-sm">Mastering</h4>
                          <p className="text-white font-medium">{album.credits.mastering}</p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Artwork</h4>
                          <p className="text-white font-medium">{album.credits.artwork}</p>
                        </div>
                        <div>
                          <h4 className="text-gray-400 text-sm">Record Label</h4>
                          <p className="text-white font-medium">{album.label}</p>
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
                      <h3 className="text-xl font-semibold">Album Reviews ({formatNumber(album.comments)})</h3>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Star className="w-5 h-5 text-yellow-400 fill-current" />
                          <span className="text-lg font-semibold">{getAverageRating()}</span>
                          <span className="text-gray-400">out of 5</span>
                        </div>
                      </div>
                    </div>

                    {/* Rating Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <div key={rating} className="flex items-center space-x-3">
                            <span className="text-sm text-gray-400 w-8">{rating} ⭐</span>
                            <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
                                style={{ width: `${rating === 5 ? 65 : rating === 4 ? 25 : rating === 3 ? 8 : rating === 2 ? 2 : 0}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-400 w-8">
                              {rating === 5 ? '65%' : rating === 4 ? '25%' : rating === 3 ? '8%' : rating === 2 ? '2%' : '0%'}
                            </span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="space-y-4">
                        <div className="text-center">
                          <div className="text-4xl font-bold text-white mb-2">{getAverageRating()}</div>
                          <div className="flex justify-center space-x-1 mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star 
                                key={star} 
                                className={`w-5 h-5 ${star <= Math.floor(getAverageRating()) ? 'text-yellow-400 fill-current' : 'text-gray-600'}`} 
                              />
                            ))}
                          </div>
                          <p className="text-gray-400 text-sm">Based on {formatNumber(album.comments)} reviews</p>
                        </div>
                      </div>
                    </div>

                    {/* Write Review */}
                    <div className="border-t border-white/10 pt-6">
                      <h4 className="text-lg font-semibold mb-4">Write a Review</h4>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">Your Rating:</span>
                          <div className="flex space-x-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button key={star} className="text-gray-600 hover:text-yellow-400 transition-colors">
                                <Star className="w-5 h-5" />
                              </button>
                            ))}
                          </div>
                        </div>
                        <textarea
                          placeholder="Share your thoughts about this album..."
                          className="w-full bg-black/40 border border-gray-600 rounded-lg p-4 text-white placeholder-gray-400 resize-none focus:border-blue-500 focus:outline-none"
                          rows={4}
                        />
                        <div className="flex justify-end">
                          <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors">
                            Submit Review
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Reviews List */}
                    <div className="border-t border-white/10 pt-6">
                      <div className="space-y-6">
                        {[
                          { 
                            user: 'musiccritic_pro', 
                            rating: 5, 
                            text: 'Absolutely stunning album! Luna Echo has outdone themselves with this collection. Each track flows seamlessly into the next, creating an immersive journey through digital soundscapes. The production quality is top-notch, and the emotional depth in tracks like "Midnight Dreams" is simply breathtaking.', 
                            time: '2 days ago', 
                            helpful: 42,
                            verified: true
                          },
                          { 
                            user: 'electronicfan99', 
                            rating: 4, 
                            text: 'Really solid electronic album with great atmosphere. Some tracks are absolute bangers, especially "Digital Dawn" and "Neon Pulse". Only complaint is that a few tracks in the middle feel a bit repetitive, but overall a great listen for any electronic music fan.', 
                            time: '1 week ago', 
                            helpful: 28,
                            verified: false
                          },
                          { 
                            user: 'ambientlover', 
                            rating: 5, 
                            text: 'Perfect for studying, coding, or just relaxing. The ambient textures are incredible and the way each song builds and evolves is masterful. This is going straight to my favorites playlist.', 
                            time: '2 weeks ago', 
                            helpful: 15,
                            verified: true
                          }
                        ].map((review, index) => (
                          <div key={index} className="bg-black/20 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-800 rounded-full flex items-center justify-center">
                                  <User className="w-5 h-5" />
                                </div>
                                <div>
                                  <div className="flex items-center space-x-2">
                                    <span className="font-medium text-white">{review.user}</span>
                                    {review.verified && (
                                      <div className="bg-blue-500 p-1 rounded-full">
                                        <Check className="w-2 h-2" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <div className="flex space-x-1">
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <Star 
                                          key={star} 
                                          className={`w-3 h-3 ${star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-600'}`} 
                                        />
                                      ))}
                                    </div>
                                    <span className="text-gray-400 text-sm">{review.time}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <p className="text-gray-300 mb-3 leading-relaxed">{review.text}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-400">
                              <button className="flex items-center space-x-1 hover:text-white transition-colors">
                                <Star className="w-4 h-4" />
                                <span>Helpful ({review.helpful})</span>
                              </button>
                              <button className="hover:text-white transition-colors">Reply</button>
                            </div>
                          </div>
                        ))}
                      </div>
                      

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
                <p className="text-gray-300 text-sm leading-relaxed mb-4">{album.description}</p>
                
                {/* Tags */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-400">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {album.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs hover:bg-gray-600 cursor-pointer transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Artist Info */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Artist</h3>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-white">{album.artist.name}</h4>
                      {album.artist.verified && (
                        <div className="bg-blue-500 p-1 rounded-full">
                          <Award className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <p className="text-gray-400 text-sm">{formatNumber(album.artist.followers)} followers</p>
                  </div>
                </div>
                <p className="text-gray-300 text-sm mb-4">{album.artist.bio}</p>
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
                    <span className="text-white font-medium">{album.releaseDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Genre</span>
                    <span className="text-white font-medium">{album.genre}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Label</span>
                    <span className="text-white font-medium">{album.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tracks</span>
                    <span className="text-white font-medium">{album.totalTracks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Duration</span>
                    <span className="text-white font-medium">{album.totalDuration}</span>
                  </div>
                </div>
              </div>

              {/* Related Albums */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">More by {album.artist.name}</h3>
                <div className="space-y-3">
                  {album.relatedAlbums.filter(a => a.artist === album.artist.name).map((relatedAlbum) => (
                    <div key={relatedAlbum.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors group">
                      <div className="w-12 h-12 bg-gradient-to-r from-gray-600 to-gray-800 rounded-lg flex items-center justify-center">
                        <Disc3 className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate group-hover:text-blue-400 transition-colors">
                          {relatedAlbum.title}
                        </h4>
                        <p className="text-gray-400 text-sm">{relatedAlbum.year}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <h4 className="text-md font-semibold mt-6 mb-3">You Might Also Like</h4>
                <div className="space-y-3">
                  {album.relatedAlbums.filter(a => a.artist !== album.artist.name).map((relatedAlbum) => (
                    <div key={relatedAlbum.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors group">
                      <div className="w-12 h-12 bg-gradient-to-r from-gray-600 to-gray-800 rounded-lg flex items-center justify-center">
                        <Disc3 className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate group-hover:text-blue-400 transition-colors">
                          {relatedAlbum.title}
                        </h4>
                        <p className="text-gray-400 text-sm">{relatedAlbum.artist} • {relatedAlbum.year}</p>
                      </div>
                    </div>
                  ))}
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