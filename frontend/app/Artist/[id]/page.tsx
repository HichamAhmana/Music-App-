"use client";

import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Heart,
  Share2,
  MoreHorizontal,
  User,
  Music,
  Disc3,
  Award,
  Users,
  Calendar,
  MapPin,
  Globe,
  Instagram,
  Twitter,
  Youtube,
  ExternalLink,
  Star,
  Headphones,
  Crown,
  Grid,
  List,
  ArrowLeft
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

// TypeScript interfaces for proper typing
interface Artist {
  id: number;
  name: string;
  profile_picture?: string;
  verified?: boolean;
  is_public?: boolean;
  nationality?: string;
  label?: string;
  website?: string;
  followers?: number;
  monthly_listeners?: number;
  total_plays?: number;
  location?: string;
  join_date?: string;
  total_tracks?: number;
  total_albums?: number;
  average_rating?: number;
  bio?: {
    short: string;
    full: string;
  };
  social_media?: {
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
  platforms?: {
    spotify?: string;
    apple?: string;
    youtube?: string;
  };
  songs?: Song[];
}

interface Song {
  id: number;
  title: string;
  duration?: number;
  cover_image?: string;
  genre?: {
    name: string;
  };
  likes_count?: number;
  uploaded_by?: {
    username: string;
  };
  rank?: number;
  album?: {
    title: string;
  };
  plays?: number;
  duration_formatted?: string;
}

interface Album {
  id: number;
  title: string;
  cover_image?: string;
  type?: string;
  year?: number;
  description?: string;
  trackCount?: number;
  plays?: number;
  duration?: string;
  genre?: {
    name: string;
  };
  release_date?: string;
  total_tracks?: number;
  duration_formatted?: string;
}

const ArtistPublicPage = () => {
  const params = useParams();
  const artistId = params.id as string;
  const router = useRouter();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedAlbum, setSelectedAlbum] = useState('all');
  const [showBio, setShowBio] = useState(false);

  const [artist, setArtist] = useState<Artist | null>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [topTracks, setTopTracks] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArtistData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`http://localhost:8000/api/artists/${artistId}/`);
        if (!res.ok) throw new Error('Artist not found');
        const data = await res.json();
        setArtist(data);
        setAlbums(data.albums || []);
        setTopTracks(data.top_tracks || []);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load artist';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };
    if (artistId) fetchArtistData();
  }, [artistId]);



  const similarArtists = [
    { id: 'similar1', name: 'Voltage', followers: '1.2M', image: '/api/placeholder/150/150' },
    { id: 'similar2', name: 'Serene Sounds', followers: '890K', image: '/api/placeholder/150/150' },
    { id: 'similar3', name: 'Digital Dreams', followers: '756K', image: '/api/placeholder/150/150' },
    { id: 'similar4', name: 'Neon Waves', followers: '643K', image: '/api/placeholder/150/150' }
  ];

  const concerts = [
    { id: 'concert1', venue: 'Tokyo Dome', date: '2024-03-15', city: 'Tokyo, Japan', status: 'upcoming' },
    { id: 'concert2', venue: 'Electric Festival', date: '2024-04-22', city: 'Los Angeles, USA', status: 'upcoming' },
    { id: 'concert3', venue: 'Digital Dreams Festival', date: '2024-05-18', city: 'Berlin, Germany', status: 'upcoming' }
  ];

  const togglePlay = (trackId: number | string | null = null) => {
    if (trackId) {
      setCurrentTrack(trackId.toString());
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };



  const formatNumber = (num: number | undefined | null | unknown) => {
    if (typeof num !== 'number' || isNaN(num)) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getAlbumTypeColor = (type: string) => {
    switch (type) {
      case 'Album': return 'text-blue-400';
      case 'EP': return 'text-purple-400';
      case 'Single': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };



  if (isLoading) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;
  }

  if (error) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">{error}</div>;
  }

  if (!artist) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Artist not found.</div>;
  }

  // Calculate main genre/category and total likes
  const mainGenre = albums.length > 0 && albums[0].genre ? albums[0].genre.name : (topTracks.length > 0 && topTracks[0].genre ? topTracks[0].genre.name : null);
  const totalLikes = topTracks.reduce((sum, track) => sum + (track.likes_count || 0), 0);
  // Get unique collaborators (uploaded_by usernames)
  const collaborators = Array.from(new Set(topTracks.map(track => track.uploaded_by?.username).filter(Boolean)));

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Song page background gradient */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-black/80" />
      </div>
      {/* Hero Section */}
      <div className="relative">
        {/* Background: artist image blurred and dimmed, a bit darker and less blurred */}
        <div className="absolute inset-0 overflow-hidden z-0">
          <div
            className="w-full h-full bg-cover bg-[center_top_30%] filter blur opacity-70 scale-110 transition-all duration-300"
            style={{
              backgroundImage: `url(${artist.profile_picture || '/fallback-artist-bg.jpg'})`,
              backgroundColor: !artist.profile_picture ? '#18181b' : undefined,
            }}
          />
          {/* Make overlay a bit darker */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black/80" />
        </div>
        <div className="relative container mx-auto px-6 pt-20 pb-12 z-10">
          <button
            onClick={() => router.back()}
            className="absolute top-4 left-4 z-50 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-full p-2 shadow-lg border border-gray-700 transition-all"
            aria-label="Back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex flex-col md:flex-row items-end md:items-center gap-8">
            {/* Artist Image (large, visually balanced) */}
            <div className="flex-shrink-0 flex flex-col items-center justify-center">
              <div className="relative group">
                <div className="w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden shadow-2xl border-4 border-white/20 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  {artist.profile_picture ? (
                    <img src={artist.profile_picture} alt={artist.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-24 h-24 md:w-32 md:h-32 text-white/80" />
                  )}
                </div>
                {/* Verified Badge */}
                {artist.verified && (
                  <div className="absolute -bottom-2 -right-2 bg-blue-500 p-3 rounded-full border-4 border-black">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                )}
              </div>
            </div>
            {/* Artist Info */}
            <div className="flex-1 flex flex-col justify-center gap-4">
              {/* Type and Public */}
              <div className="flex items-center gap-3 text-base md:text-lg text-gray-300">
                <Crown className="w-5 h-5 md:w-6 md:h-6" />
                <span className="font-semibold tracking-wide">ARTIST</span>
                {artist.verified && (
                  <span className="ml-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center"><Award className="w-4 h-4 mr-1" /> Verified</span>
                )}
                {artist.is_public && (
                  <>
                    <span>•</span>
                    <Globe className="w-5 h-5 md:w-6 md:h-6" />
                    <span>PUBLIC</span>
                  </>
                )}
              </div>
              {/* Name */}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
                {artist.name}
              </h1>
              {/* Info Row */}
              <div className="flex flex-wrap items-center gap-4 text-lg md:text-xl text-gray-300">
                {mainGenre && <span className="font-medium">{mainGenre}</span>}
                {artist.nationality && <><span className="text-gray-400">•</span><span>{artist.nationality}</span></>}
                {artist.label && <><span className="text-gray-400">•</span><span>{artist.label}</span></>}
                {artist.website && <><span className="text-gray-400">•</span><a href={artist.website} target="_blank" rel="noopener noreferrer" className="hover:underline">Website</a></>}
              </div>
              {/* Followers and Listeners */}
              <div className="flex flex-wrap items-center gap-6 text-base md:text-lg text-gray-300">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 md:w-6 md:h-6" />
                  <span>{formatNumber(artist.followers)} followers</span>
                </div>
                <div className="flex items-center gap-2">
                  <Headphones className="w-5 h-5 md:w-6 md:h-6" />
                  <span>{formatNumber(artist.monthly_listeners)} monthly listeners</span>
                </div>
                {artist.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 md:w-6 md:h-6" />
                    <span>{artist.location}</span>
                  </div>
                )}
              </div>
              {/* Bio */}
              {artist.bio?.short && (
                <p className="text-xl text-gray-300 max-w-2xl leading-relaxed">
                  {artist.bio.short}
                </p>
              )}
              {/* Action Buttons */}
              <div className="flex items-center gap-4 pt-2">
                <button
                  className="px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg bg-white text-black"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button className="p-3 rounded-full border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all">
                  <Heart className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-full border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-full border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Navigation Tabs */}
            <div className="border-b border-gray-700">
              <div className="flex space-x-8">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'discography', label: 'Discography' },
                  { id: 'concerts', label: 'Concerts' },
                  { id: 'about', label: 'About' }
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
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Popular Tracks */}
                <section>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Popular</h2>
                  </div>

                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                    <div className="divide-y divide-white/5">
                      {topTracks.map((track, index) => (
                        <div 
                          key={track.id} 
                          className="p-4 hover:bg-white/5 transition-all group cursor-pointer"
                          onClick={() => togglePlay(track.id)}
                        >
                          <div className="flex items-center space-x-4">
                            {/* Rank */}
                            <div className="w-8 text-center">
                              <span className={`text-2xl font-bold ${
                                index < 3 ? 'text-white' : 'text-gray-400'
                              }`}>
                                {track.rank}
                              </span>
                            </div>

                            {/* Play Button */}
                            <button className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform">
                              {currentTrack === track.id.toString() && isPlaying ? (
                                <Pause className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4 ml-0.5" />
                              )}
                            </button>

                            {/* Track Info */}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-white">{track.title}</h4>
                              <p className="text-gray-400 text-sm">{track.album?.title || 'Unknown Album'}</p>
                            </div>

                            {/* Plays */}
                            <div className="text-gray-400 text-sm">
                              {formatNumber(track.plays)} plays
                            </div>

                            {/* Duration */}
                            <div className="text-gray-400 text-sm w-16 text-right">
                              {track.duration_formatted || '0:00'}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="p-2 text-gray-400 hover:text-white rounded-full transition-colors">
                                <Heart className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-gray-400 hover:text-white rounded-full transition-colors">
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Latest Release */}
                <section>
                  <h2 className="text-2xl font-bold text-white mb-6">Latest Release</h2>
                  <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-blue-500/30 flex items-center space-x-6">
                    {/* Show latest song cover or album cover */}
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center overflow-hidden">
                      {topTracks.length > 0 && topTracks[0].cover_image ? (
                        <img src={topTracks[0].cover_image} alt={topTracks[0].title} className="w-full h-full object-cover" />
                      ) : albums.length > 0 && albums[0].cover_image ? (
                        <img src={albums[0].cover_image} alt={albums[0].title} className="w-full h-full object-cover" />
                      ) : (
                        <Disc3 className="w-16 h-16 text-white/80" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-semibold">NEW</span>
                        <span className="text-blue-400 text-sm font-medium">{topTracks.length > 0 ? 'SINGLE' : 'ALBUM'}</span>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">{topTracks.length > 0 ? topTracks[0].title : (albums[0]?.title || 'No Release')}</h3>
                      <p className="text-gray-300 mb-3">{topTracks.length > 0 ? (topTracks[0].album?.title || '') : (albums[0]?.description || '')}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-400">
                        {topTracks.length > 0 ? (
                          <>
                            <span>{topTracks[0].album?.title || 'Unknown'}</span>
                            <span>•</span>
                            <span>{topTracks[0].duration_formatted}</span>
                          </>
                        ) : albums.length > 0 ? (
                          <>
                            <span>{albums[0].release_date?.split('-')[0]}</span>
                            <span>•</span>
                            <span>{albums[0].total_tracks} tracks</span>
                            <span>•</span>
                            <span>{albums[0].duration_formatted}</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </section>
                {/* All Tracks Section */}
                <section>
                  <h2 className="text-2xl font-bold text-white mb-6">All Tracks</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {artist.songs && artist.songs.length > 0 ? artist.songs.map((track: Song) => (
                      <div key={track.id} className="bg-white/5 hover:bg-white/10 rounded-2xl p-4 flex items-center gap-4 transition-all cursor-pointer group">
                        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                          {track.cover_image ? (
                            <img src={track.cover_image} alt={track.title} className="w-full h-full object-cover" />
                          ) : (
                            <Music className="w-10 h-10 text-white/50" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-white truncate">{track.title}</h4>
                          <p className="text-gray-400 text-sm truncate">{track.album?.title || ''}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                            <span>{track.duration_formatted}</span>
                            <span>•</span>
                            <span>{track.genre?.name || ''}</span>
                          </div>
                        </div>
                      </div>
                    )) : <div className="text-gray-400">No tracks found.</div>}
                  </div>
                </section>

                {/* Albums Grid */}
                <section>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Albums</h2>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {albums.slice(0, 4).map((album: Album) => (
                      <div key={album.id} className="bg-white/5 hover:bg-white/10 rounded-2xl p-4 transition-all cursor-pointer group">
                        <div className="aspect-square rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                          {album.cover_image ? (
                            <img src={album.cover_image} alt={album.title} className="w-full h-full object-cover" />
                          ) : (
                            <Disc3 className="w-12 h-12 text-white/50" />
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button className="bg-white text-black p-3 rounded-full hover:scale-110 transition-transform">
                              <Play className="w-6 h-6 ml-1" />
                            </button>
                          </div>
                        </div>
                        <h3 className="font-semibold text-white mb-1">{album.title}</h3>
                        <div className="flex items-center space-x-2 text-sm">
                          <span className={getAlbumTypeColor(album.type || '')}>{album.type || 'Unknown'}</span>
                          <span className="text-gray-400">•</span>
                          <span className="text-gray-400">{album.year}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Listen on Popular Platforms Section */}
                <section>
                  <h2 className="text-2xl font-bold text-white mb-6">Listen on Popular Platforms</h2>
                  <div className="flex flex-wrap gap-6 items-center">
                    {/* Spotify */}
                    <a
                      href={artist.platforms?.spotify || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 px-8 py-5 rounded-2xl bg-white/10 hover:bg-green-600/80 shadow-2xl backdrop-blur-md transition-all text-lg font-semibold text-white border border-white/10"
                      style={{ minWidth: 220 }}
                    >
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="12" fill="#1DB954"/><path d="M17.25 16.25C16.5 15.75 14.25 15 12 15C9.75 15 7.5 15.75 6.75 16.25" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M17.25 13.25C16.5 12.75 14.25 12 12 12C9.75 12 7.5 12.75 6.75 13.25" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M17.25 10.25C16.5 9.75 14.25 9 12 9C9.75 9 7.5 9.75 6.75 10.25" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      <span>Spotify</span>
                    </a>
                    {/* Apple Music */}
                    <a
                      href={artist.platforms?.apple || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 px-8 py-5 rounded-2xl bg-white/10 hover:bg-gray-900/80 shadow-2xl backdrop-blur-md transition-all text-lg font-semibold text-white border border-white/10"
                      style={{ minWidth: 220 }}
                    >
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="12" fill="#000"/><path d="M16.5 13.5C16.5 15.5 15 17 13 17C12.5 17 12 16.5 11.5 16.5C11 16.5 10.5 17 10 17C8 17 6.5 15.5 6.5 13.5C6.5 11.5 8 10 10 10C10.5 10 11 10.5 11.5 10.5C12 10.5 12.5 10 13 10C15 10 16.5 11.5 16.5 13.5Z" fill="white"/><path d="M13.5 7.5C13.5 8.32843 12.8284 9 12 9C11.1716 9 10.5 8.32843 10.5 7.5C10.5 6.67157 11.1716 6 12 6C12.8284 6 13.5 6.67157 13.5 7.5Z" fill="white"/></svg>
                      <span>Apple Music</span>
                    </a>
                    {/* YouTube */}
                    <a
                      href={artist.platforms?.youtube || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 px-8 py-5 rounded-2xl bg-white/10 hover:bg-red-600/80 shadow-2xl backdrop-blur-md transition-all text-lg font-semibold text-white border border-white/10"
                      style={{ minWidth: 220 }}
                    >
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="12" fill="#FF0000"/><path d="M10 15V9L15 12L10 15Z" fill="white"/></svg>
                      <span>YouTube</span>
                    </a>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'discography' && (
              <div className="space-y-6">
                {/* Discography Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <select 
                      value={selectedAlbum}
                      onChange={(e) => setSelectedAlbum(e.target.value)}
                      className="bg-black/40 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="all">All Releases</option>
                      <option value="albums">Albums Only</option>
                      <option value="eps">EPs Only</option>
                      <option value="singles">Singles Only</option>
                    </select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded transition-colors ${
                        viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded transition-colors ${
                        viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Discography Grid/List */}
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {albums.map((album) => (
                      <div key={album.id} className="bg-white/5 hover:bg-white/10 rounded-2xl p-6 transition-all cursor-pointer group">
                        <div className="aspect-square rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                          {album.cover_image ? (
                            <img src={album.cover_image} alt={album.title} className="w-full h-full object-cover" />
                          ) : (
                            <Disc3 className="w-16 h-16 text-white/50" />
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button className="bg-white text-black p-4 rounded-full hover:scale-110 transition-transform">
                              <Play className="w-8 h-8 ml-1" />
                            </button>
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{album.title}</h3>
                        <p className="text-gray-300 text-sm mb-3">{album.description}</p>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-2">
                            <span className={getAlbumTypeColor(album.type || '')}>{album.type || 'Unknown'}</span>
                            <span className="text-gray-400">•</span>
                            <span className="text-gray-400">{album.year}</span>
                          </div>
                          <span className="text-gray-400">{album.trackCount} tracks</span>
                        </div>
                        <div className="mt-3 pt-3 border-t border-white/10">
                          <div className="flex items-center space-x-2 text-gray-400 text-sm">
                            <Play className="w-4 h-4" />
                            <span>{formatNumber(album.plays)} plays</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                    <div className="divide-y divide-white/5">
                      {albums.map((album) => (
                        <div key={album.id} className="p-6 hover:bg-white/5 transition-all cursor-pointer group">
                          <div className="flex items-center space-x-6">
                            <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                              <Disc3 className="w-10 h-10 text-white/50" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-white mb-1">{album.title}</h3>
                              <p className="text-gray-300 mb-2">{album.description}</p>
                              <div className="flex items-center space-x-4 text-sm text-gray-400">
                                <span className={getAlbumTypeColor(album.type || '')}>{album.type || 'Unknown'}</span>
                                <span>•</span>
                                <span>{album.year}</span>
                                <span>•</span>
                                <span>{album.trackCount} tracks</span>
                                <span>•</span>
                                <span>{album.duration}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-gray-400 text-sm mb-2">
                                {formatNumber(album.plays)} plays
                              </div>
                              <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors">
                                View Album
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'concerts' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">Upcoming Concerts</h2>
                </div>

                <div className="space-y-4">
                  {concerts.map((concert) => (
                    <div key={concert.id} className="bg-white/5 hover:bg-white/10 rounded-2xl p-6 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-white">
                              {new Date(concert.date).getDate()}
                            </div>
                            <div className="text-sm text-gray-400 uppercase">
                              {new Date(concert.date).toLocaleDateString('en', { month: 'short' })}
                            </div>
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-white">{concert.venue}</h3>
                            <p className="text-gray-400">{concert.city}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-medium">
                            {concert.status === 'upcoming' ? 'On Sale' : 'Sold Out'}
                          </span>
                          <button className="bg-white text-black px-6 py-2 rounded-full font-semibold hover:scale-105 transition-transform">
                            Get Tickets
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tour Banner */}
                <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-8 border border-purple-500/30">
                  <div className="text-center">
                    <h3 className="text-3xl font-bold text-white mb-4">Digital Horizons World Tour 2024</h3>
                    <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                      Experience Luna Echo&apos;s latest album live across major cities worldwide. 
                      An immersive audiovisual journey through digital soundscapes.
                    </p>

                  </div>
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div className="space-y-8">
                {/* Biography */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <h3 className="text-2xl font-bold text-white mb-4">Biography</h3>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-gray-300 leading-relaxed mb-4">
                      {showBio ? artist.bio?.full || '' : artist.bio?.short || ''}
                    </p>
                    <button
                      onClick={() => setShowBio(!showBio)}
                      className="text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      {showBio ? 'Show less' : 'Read more'}
                    </button>
                  </div>
                </div>

                {/* Artist Facts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h4 className="text-lg font-bold text-white mb-4">Artist Facts</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Career Started</span>
                        <span className="text-white">{artist.join_date ? new Date(artist.join_date).getFullYear() : 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Tracks</span>
                        <span className="text-white">{artist.total_tracks}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Albums Released</span>
                        <span className="text-white">{artist.total_albums}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Plays</span>
                        <span className="text-white">{formatNumber(artist.total_plays)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Average Rating</span>
                        <span className="text-white flex items-center">
                          {artist.average_rating}
                          <Star className="w-4 h-4 text-yellow-400 ml-1 fill-current" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h4 className="text-lg font-bold text-white mb-4">Connect</h4>
                    <div className="space-y-3">
                      <a href="#" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors">
                        <Globe className="w-5 h-5" />
                        <span>{artist.website}</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <a href="#" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors">
                        <Instagram className="w-5 h-5" />
                        <span>{artist.social_media?.instagram || 'N/A'}</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <a href="#" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors">
                        <Twitter className="w-5 h-5" />
                        <span>{artist.social_media?.twitter || 'N/A'}</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <a href="#" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors">
                        <Youtube className="w-5 h-5" />
                        <span>{artist.social_media?.youtube || 'N/A'}</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Awards & Recognition */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <h4 className="text-lg font-bold text-white mb-4">Awards & Recognition</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { award: 'Best Electronic Album 2024', event: 'Digital Music Awards', year: '2024' },
                      { award: 'Rising Artist of the Year', event: 'Electronic Music Festival', year: '2023' },
                      { award: 'Best Ambient Track', event: 'Chill Music Awards', year: '2023' },
                      { award: 'Producer of the Year', event: 'Tokyo Music Awards', year: '2022' }
                    ].map((award, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                        <div className="bg-yellow-500/20 p-2 rounded-lg">
                          <Award className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div>
                          <h5 className="font-medium text-white">{award.award}</h5>
                          <p className="text-gray-400 text-sm">{award.event} • {award.year}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Artist Stats */}
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">Statistics</h3>
              <div className="space-y-4">
                {/* Monthly Listeners */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Monthly Listeners</span>
                    <span className="text-white font-medium">{formatNumber(artist.monthly_listeners)}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    {(() => {
                      const maxStat = Math.max(
                        artist.monthly_listeners || 0,
                        artist.followers || 0,
                        artist.total_plays || 0,
                        1
                      );
                      const percent = artist.monthly_listeners && artist.monthly_listeners > 0 ? Math.min(100, (artist.monthly_listeners / maxStat) * 100) : 0;
                      return (
                        <div
                          className="h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all"
                          style={{ width: percent + '%' }}
                        />
                      );
                    })()}
                  </div>
                </div>
                {/* Followers */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Followers</span>
                    <span className="text-white font-medium">{formatNumber(artist.followers)}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    {(() => {
                      const maxStat = Math.max(
                        artist.monthly_listeners || 0,
                        artist.followers || 0,
                        artist.total_plays || 0,
                        1
                      );
                      const percent = artist.followers && artist.followers > 0 ? Math.min(100, (artist.followers / maxStat) * 100) : 0;
                      return (
                        <div
                          className="h-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all"
                          style={{ width: percent + '%' }}
                        />
                      );
                    })()}
                  </div>
                </div>
                {/* Total Plays */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Total Plays</span>
                    <span className="text-white font-medium">{formatNumber(artist.total_plays)}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    {(() => {
                      const maxStat = Math.max(
                        artist.monthly_listeners || 0,
                        artist.followers || 0,
                        artist.total_plays || 0,
                        1
                      );
                      const percent = artist.total_plays && artist.total_plays > 0 ? Math.min(100, (artist.total_plays / maxStat) * 100) : 0;
                      return (
                        <div
                          className="h-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full transition-all"
                          style={{ width: percent + '%' }}
                        />
                      );
                    })()}
                  </div>
                </div>
                {/* Total Likes */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Total Likes</span>
                    <span className="text-white font-medium">{formatNumber(totalLikes)}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
                    {(() => {
                      const maxStat = Math.max(
                        artist.monthly_listeners || 0,
                        artist.followers || 0,
                        artist.total_plays || 0,
                        totalLikes,
                        1
                      );
                      const percent = totalLikes > 0 ? Math.min(100, (totalLikes / maxStat) * 100) : 0;
                      return (
                        <div
                          className="h-2 bg-gradient-to-r from-pink-500 to-red-600 rounded-full transition-all"
                          style={{ width: percent + '%' }}
                        />
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Similar Artists */}
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">Fans also like</h3>
              <div className="space-y-3">
                {similarArtists.map((similar) => (
                  <div key={similar.id} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer transition-all group">
                    <div className="w-12 h-12 bg-gradient-to-r from-gray-600 to-gray-800 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white truncate group-hover:text-blue-400 transition-colors">
                        {similar.name}
                      </h4>
                      <p className="text-gray-400 text-sm">{similar.followers} followers</p>
                    </div>
                    <button className="bg-transparent border border-gray-600 text-gray-400 hover:border-white hover:text-white px-3 py-1 rounded-full text-sm transition-all">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Latest Activity */}
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">Latest Activity</h3>
              <div className="space-y-4">
                {[
                  { type: 'release', text: 'Released new album "Digital Horizons"', time: '2 days ago' },
                  { type: 'concert', text: 'Announced world tour dates', time: '1 week ago' },
                  { type: 'collaboration', text: 'Collaborated with Voltage on "Cosmic Drift"', time: '2 weeks ago' },
                  { type: 'milestone', text: 'Reached 5M monthly listeners', time: '1 month ago' }
                ].map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="bg-blue-500/20 p-2 rounded-lg mt-1">
                      {activity.type === 'release' && <Disc3 className="w-4 h-4 text-blue-400" />}
                      {activity.type === 'concert' && <Calendar className="w-4 h-4 text-purple-400" />}
                      {activity.type === 'collaboration' && <Users className="w-4 h-4 text-green-400" />}
                      {activity.type === 'milestone' && <Star className="w-4 h-4 text-yellow-400" />}
                    </div>
                    <div>
                      <p className="text-white text-sm">{activity.text}</p>
                      <p className="text-gray-400 text-xs">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Collaborators Section */}
            {collaborators.length > 0 && (
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10 mt-8">
                <h3 className="text-lg font-bold text-white mb-4">Collaborators</h3>
                <div className="flex flex-wrap gap-3">
                  {collaborators.map((username, idx) => (
                    <span key={idx} className="bg-blue-700/30 text-blue-200 px-4 py-2 rounded-full text-sm font-medium">{username}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Featured In Section (placeholder if no data) */}
            {/* If you have playlist/compilation data, map and show here. Otherwise, show a placeholder. */}
            {/*
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-white/10 mt-8">
              <h3 className="text-lg font-bold text-white mb-4">Featured In</h3>
              <div className="text-gray-400">No featured playlists or compilations yet.</div>
            </div>
            */}
          </div>
        </div>
      </div>

      {/* Floating Player Controls */}
      {isPlaying && (
        <div className="fixed bottom-4 right-4 bg-black/90 backdrop-blur-md rounded-2xl p-4 border border-white/20 z-50">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Music className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="text-white font-medium">Now Playing</h4>
              <p className="text-gray-400 text-sm">{artist.name}</p>
            </div>
            <button
              onClick={() => setIsPlaying(false)}
              className="bg-white text-black p-2 rounded-full hover:scale-110 transition-transform"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-blue-500/20 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ArtistPublicPage;